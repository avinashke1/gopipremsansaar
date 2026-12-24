// The owner's website: one password, today's numbers, orders, returns, customers, stock.
import { BadRequestException, Body, CanActivate, ConflictException, Controller, ExecutionContext, Get, HttpCode, Injectable, Param, Post, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { hash } from 'bcryptjs';
import type { Response } from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { join } from 'node:path';

import { returnStock, takeStock, view } from './orders';
import { razorpayOn, refund } from './pay';
import { db, env, invoiceFor, type Line, orderNumber, TRACKING_STAGES } from './shop';

const sessions = new Map<string, number>(); // token -> expiry; a restart signs the owner out
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const PACKED = 2;

@Injectable()
export class Owner implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const token = String(ctx.switchToHttp().getRequest().headers.authorization ?? '').replace('Bearer ', '');
    if ((sessions.get(token) ?? 0) < Date.now()) throw new UnauthorizedException('Sign in again');
    return true;
  }
}

/** Refunds through the gateway when money was really taken; a simulated payment gets a simulated refund. */
async function giveBack(o: { paymentMode: string; paymentId: string | null; total: number; number: number }) {
  if (o.paymentMode === 'simulated') return `sim_refund_${o.number}`;
  if (o.paymentMode !== 'razorpay' || !o.paymentId || !razorpayOn()) throw new ConflictException('There is no payment to refund on this order');
  try {
    return (await refund(o.paymentId, o.total)).id;
  } catch (e) {
    throw new ConflictException(`Razorpay refused the refund: ${(e as Error).message}`);
  }
}

@Controller('admin')
export class AdminController {
  @Get()
  page(@Res() res: Response) {
    res.sendFile(join(process.cwd(), 'admin.html'));
  }

  @Post('login')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  login(@Body() body: { password?: unknown }) {
    const password = env('ADMIN_PASSWORD');
    if (password.length < 8 || !same(String(body.password ?? ''), password)) throw new UnauthorizedException('Wrong password');
    const token = randomBytes(32).toString('hex');
    sessions.set(token, Date.now() + 12 * 3600e3);
    return { token, stages: TRACKING_STAGES, razorpay: razorpayOn() };
  }

  @Get('data')
  @UseGuards(Owner)
  async data() {
    const [orders, returns, users, products] = await Promise.all([
      db.order.findMany({ where: { status: { in: ['CONFIRMED', 'CANCELLED'] } }, include: { user: true, returns: true }, orderBy: { createdAt: 'desc' }, take: 200 }),
      db.return.findMany({ include: { order: true }, orderBy: { createdAt: 'desc' }, take: 100 }),
      db.user.findMany({ where: { deletedAt: null }, orderBy: { createdAt: 'desc' }, take: 500, include: { _count: { select: { orders: { where: { status: 'CONFIRMED' } } } } } }),
      db.product.findMany({ where: { stock: { lte: 10 }, active: true }, orderBy: { stock: 'asc' }, take: 100 }),
    ]);
    // Sales = money actually received and not refunded. Days are Indian days.
    const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const sold = (await db.order.findMany({ where: { status: 'CONFIRMED', refundId: null, paidAt: { not: null }, paymentMode: { not: 'replacement' } }, select: { paidAt: true, total: true, paymentMode: true } }));
    const sum = (list: typeof sold) => ({ orders: list.length, amount: list.reduce((a, o) => a + o.total, 0) });
    const today = day(new Date()), month = today.slice(0, 7);
    return {
      sales: { today: sum(sold.filter((o) => day(o.paidAt!) === today)), month: sum(sold.filter((o) => day(o.paidAt!).startsWith(month))), all: sum(sold), testOrders: sold.filter((o) => o.paymentMode === 'simulated').length },
      orders: orders.map((o) => ({ ...view(o), customer: { name: o.user.name, phone: o.user.phone } })),
      returns: returns.map((r) => ({ id: r.id, type: r.type, reason: r.reason, status: r.status, createdAt: r.createdAt, number: orderNumber(r.order.number), total: r.order.total })),
      customers: users.map((u) => ({ id: u.id, name: u.name, phone: u.phone, photo: u.photo, orders: u._count.orders, joined: u.createdAt })),
      lowStock: products.map((p) => ({ id: p.id, name: (p.data as { name: string }).name, stock: p.stock })),
    };
  }

  @Post('orders/:id/stage')
  @HttpCode(200)
  @UseGuards(Owner)
  async stage(@Param('id') id: string, @Body() body: { stage?: unknown; courier?: unknown; awb?: unknown }) {
    const stage = Number(body.stage);
    if (!Number.isInteger(stage) || stage < 0 || stage >= TRACKING_STAGES.length) throw new BadRequestException('Unknown stage');
    const text = (v: unknown) => String(v ?? '').trim().slice(0, 60) || null;
    const { count } = await db.order.updateMany({ where: { id, status: 'CONFIRMED' }, data: { stage, courier: text(body.courier), awb: text(body.awb) } });
    if (!count) throw new ConflictException('Only confirmed orders can move');
  }

  @Post('orders/:id/cancel')
  @HttpCode(200)
  @UseGuards(Owner)
  async cancel(@Param('id') id: string) {
    // Claim first, so two clicks can't refund twice; undone if the refund fails.
    const { count } = await db.order.updateMany({ where: { id, status: 'CONFIRMED', stage: { lt: PACKED }, refundId: null }, data: { status: 'CANCELLED' } });
    if (!count) throw new ConflictException('Only orders that are not yet packed can be cancelled');
    const o = await db.order.findUniqueOrThrow({ where: { id } });
    try {
      const refundId = o.paymentMode === 'replacement' ? null : await giveBack(o);
      await db.$transaction(async (tx) => {
        await tx.order.update({ where: { id }, data: { refundId } });
        await returnStock(tx, o.lines as Line[]);
      });
    } catch (e) {
      await db.order.update({ where: { id }, data: { status: 'CONFIRMED' } });
      throw e;
    }
  }

  @Post('returns/:id')
  @HttpCode(200)
  @UseGuards(Owner)
  async decide(@Param('id') id: string, @Body() body: { approve?: unknown }) {
    const { count } = await db.return.updateMany({ where: { id, status: 'REQUESTED' }, data: { status: body.approve === true ? 'DONE' : 'REJECTED' } });
    if (!count) throw new ConflictException('This request was already decided');
    if (body.approve !== true) return;
    const r = await db.return.findUniqueOrThrow({ where: { id }, include: { order: true } });
    const o = r.order;
    try {
      if (r.type === 'refund') {
        const refundId = await giveBack(o);
        await db.order.update({ where: { id: o.id }, data: { refundId } });
      } else {
        await db.$transaction(async (tx) => {
          await takeStock(tx, o.lines as Line[]);
          await tx.order.create({ data: { userId: o.userId, requestKey: `replacement-${r.id}`, status: 'CONFIRMED', lines: o.lines as object, address: o.address as object, total: 0, shipping: 0, payToken: randomBytes(24).toString('hex'), paymentMode: 'replacement', replacesOrderId: o.id } });
        });
      }
    } catch (e) {
      await db.return.update({ where: { id }, data: { status: 'REQUESTED' } });
      throw e;
    }
  }

  /** The admin page prints this, so no PDF engine is needed on the server. */
  @Get('orders/:id/invoice')
  @UseGuards(Owner)
  async invoice(@Param('id') id: string) {
    return invoiceFor(await db.order.findUniqueOrThrow({ where: { id } }));
  }

  @Post('stock/:id')
  @HttpCode(200)
  @UseGuards(Owner)
  async stock(@Param('id') id: string, @Body() body: { stock?: unknown }) {
    const stock = Number(body.stock);
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) throw new BadRequestException('Enter a count');
    await db.product.update({ where: { id }, data: { stock } });
  }

  /** There is no SMS provider yet, so a forgotten password is reset here and told to the customer. */
  @Post('customers/:id/reset-password')
  @HttpCode(200)
  @UseGuards(Owner)
  async reset(@Param('id') id: string) {
    const password = randomBytes(5).toString('hex');
    await db.$transaction([db.session.deleteMany({ where: { userId: id } }), db.user.update({ where: { id }, data: { passwordHash: await hash(password, 11) } })]);
    return { password };
  }

  @Post('customers/:id/remove-photo')
  @HttpCode(200)
  @UseGuards(Owner)
  async removePhoto(@Param('id') id: string) {
    await db.user.update({ where: { id }, data: { photo: null } });
  }
}
