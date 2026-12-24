// Everything the app calls.
import { BadRequestException, Body, CanActivate, ConflictException, Controller, createParamDecorator, Delete, ExecutionContext, Get, Header, HttpCode, Injectable, NotFoundException, Param, Patch, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { User } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';

import { isClean } from '../../../apps/mobile/src/lib/profanity.ts';
import { place, reconcile, view } from './orders';
import { safePhoto } from './safety';
import { db, invoiceFor } from './shop';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const PHONE = /^[6-9]\d{9}$/;

export const publicUser = (u: User) => ({ name: u.name, phone: u.phone, email: u.email ?? undefined, gender: u.gender ?? undefined, photo: u.photo ?? undefined });

async function session(user: User) {
  const token = randomBytes(32).toString('hex');
  await db.session.create({ data: { hash: sha(token), userId: user.id, expiresAt: new Date(Date.now() + 90 * 864e5) } });
  return { token, user: publicUser(user) };
}

@Injectable()
export class SignedIn implements CanActivate {
  async canActivate(ctx: ExecutionContext) {
    const req = ctx.switchToHttp().getRequest();
    const token = /^Bearer (\w{64})$/.exec(req.headers.authorization ?? '')?.[1];
    const s = token ? await db.session.findUnique({ where: { hash: sha(token) }, include: { user: true } }) : null;
    if (!s || s.expiresAt < new Date() || s.user.deletedAt) throw new UnauthorizedException('Please sign in again');
    req.user = s.user;
    req.sessionHash = s.hash;
    return true;
  }
}
const Me = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user as User);
const SessionHash = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().sessionHash as string);

function profile(body: Record<string, unknown>) {
  const out: { name?: string; email?: string | null; gender?: string | null } = {};
  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2 || name.length > 60 || !isClean(name)) throw new BadRequestException('Enter your full name, without abusive words');
    out.name = name;
  }
  if (body.email !== undefined) {
    const email = String(body.email ?? '').trim();
    if (email && (!/^\S+@\S+\.\S+$/.test(email) || email.length > 120 || !isClean(email))) throw new BadRequestException('Enter a valid email or leave it blank');
    out.email = email || null;
  }
  if (body.gender !== undefined) out.gender = body.gender === 'female' || body.gender === 'male' ? body.gender : null;
  return out;
}

@Controller()
export class CustomerController {
  @Post('auth/register')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async register(@Body() body: Record<string, unknown>) {
    const phone = String(body.phone ?? ''), password = String(body.password ?? '');
    if (!PHONE.test(phone)) throw new BadRequestException('Enter a 10-digit Indian mobile number');
    if (password.length < 6 || password.length > 72) throw new BadRequestException('Use a password of 6 to 72 characters');
    const data = profile(body);
    if (!data.name) throw new BadRequestException('Enter your full name');
    if (await db.user.findUnique({ where: { phone } })) throw new ConflictException('This number already has an account. Sign in instead.');
    return session(await db.user.create({ data: { ...data, name: data.name, phone, passwordHash: await hash(password, 11) } }));
  }

  @Post('auth/login')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(@Body() body: Record<string, unknown>) {
    const user = await db.user.findUnique({ where: { phone: String(body.phone ?? '') } });
    if (!user || user.deletedAt || !(await compare(String(body.password ?? ''), user.passwordHash))) throw new UnauthorizedException('Wrong mobile number or password');
    return session(user);
  }

  @Post('auth/logout')
  @HttpCode(204)
  @UseGuards(SignedIn)
  async logout(@SessionHash() h: string) {
    await db.session.deleteMany({ where: { hash: h } });
  }

  @Get('me')
  @UseGuards(SignedIn)
  me(@Me() user: User) {
    return publicUser(user);
  }

  @Patch('me')
  @UseGuards(SignedIn)
  async edit(@Me() user: User, @Body() body: Record<string, unknown>) {
    return publicUser(await db.user.update({ where: { id: user.id }, data: profile(body) }));
  }

  @Post('me/photo')
  @HttpCode(200)
  @UseGuards(SignedIn)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async photo(@Me() user: User, @Body() body: { data?: unknown }) {
    let photo: string | null = null;
    if (body.data !== null) {
      if (typeof body.data !== 'string' || !body.data) throw new BadRequestException('No photo received');
      try {
        photo = await safePhoto(Buffer.from(body.data, 'base64'));
      } catch (e) {
        console.error('photo check', (e as Error).message);
        throw new BadRequestException('This photo could not be checked. Please choose another one.');
      }
      if (!photo) throw new BadRequestException('This photo is not allowed. Please choose a modest, clear photo.');
    }
    return publicUser(await db.user.update({ where: { id: user.id }, data: { photo } }));
  }

  /** Personal details are wiped. Paid orders stay, because a business must keep its sales records. */
  @Delete('me')
  @HttpCode(204)
  @UseGuards(SignedIn)
  async remove(@Me() user: User) {
    await db.$transaction([
      db.session.deleteMany({ where: { userId: user.id } }),
      db.user.update({ where: { id: user.id }, data: { phone: `deleted-${user.id}`, name: 'Deleted account', email: null, gender: null, photo: null, passwordHash: '', deletedAt: new Date() } }),
    ]);
  }

  @Post('orders')
  @UseGuards(SignedIn)
  async order(@Me() user: User, @Body() body: Record<string, unknown>) {
    return view(await place(user, body));
  }

  @Get('orders')
  @UseGuards(SignedIn)
  async orders(@Me() user: User) {
    const all = await db.order.findMany({ where: { userId: user.id, status: { in: ['CONFIRMED', 'CANCELLED'] } }, include: { returns: true }, orderBy: { createdAt: 'desc' } });
    return all.map(view);
  }

  // Ownership is part of the query, so another customer's order looks exactly like a missing one.
  private async mine(user: User, id: string) {
    const o = await db.order.findFirst({ where: { id, userId: user.id }, include: { returns: true } });
    if (!o) throw new NotFoundException('Order not found');
    return o;
  }

  @Get('orders/:id')
  @UseGuards(SignedIn)
  async one(@Me() user: User, @Param('id') id: string) {
    let o = await this.mine(user, id);
    if (await reconcile(o).catch(() => false)) o = await this.mine(user, id);
    return view(o);
  }

  @Get('orders/:id/invoice')
  @UseGuards(SignedIn)
  @Header('Content-Type', 'text/html; charset=utf-8')
  async invoice(@Me() user: User, @Param('id') id: string) {
    return invoiceFor(await this.mine(user, id));
  }

  @Post('orders/:id/return')
  @UseGuards(SignedIn)
  async ask(@Me() user: User, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    const o = await this.mine(user, id);
    const reason = String(body.reason ?? '').trim();
    if (o.status !== 'CONFIRMED' || o.stage < 7) throw new BadRequestException('You can ask after the order is delivered');
    if (body.type !== 'replace' && body.type !== 'refund') throw new BadRequestException('Choose replacement or refund');
    if (reason.length < 5 || reason.length > 500) throw new BadRequestException('Tell us what is wrong');
    if (o.returns.some((r) => r.status !== 'REJECTED')) throw new ConflictException('A request already exists for this order');
    await db.return.create({ data: { orderId: o.id, type: body.type, reason } });
    return view(await this.mine(user, id));
  }
}
