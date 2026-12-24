// The payment page opened in the phone's browser, the gateway's webhook, and the way back into the app.
import { BadRequestException, Body, Controller, Get, Headers, HttpCode, NotFoundException, Param, Post, type RawBodyRequest, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

import { confirm, settle, settleById } from './orders';
import { hmac, type Payment, sameSignature, simulationOn } from './pay';
import { db, env, orderNumber } from './shop';

const APP_LINK = 'gopiprem://paid';
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function byToken(token: string) {
  const o = await db.order.findUnique({ where: { payToken: token }, include: { user: true } });
  if (!o) throw new NotFoundException();
  return o;
}

@Controller()
export class PaymentsController {
  @Get('pay/:token')
  async page(@Param('token') token: string, @Res() res: Response) {
    const o = await byToken(token);
    if (o.status !== 'PENDING_PAYMENT') return res.redirect(APP_LINK);
    const amount = `₹${(o.total / 100).toFixed(2)}`;
    const back = `location.href=${JSON.stringify(APP_LINK)}`;
    const script = o.paymentMode === 'razorpay'
      ? `<script src="https://checkout.razorpay.com/v1/checkout.js"></script><script>
const open=()=>new Razorpay(${JSON.stringify({ key: env('RAZORPAY_KEY_ID'), order_id: o.gatewayOrderId, amount: o.total, currency: 'INR', name: 'Gopi Prem Sansaar', description: orderNumber(o.number), prefill: { name: o.user.name, contact: `+91${o.user.phone}`, email: o.user.email ?? undefined }, theme: { color: '#2E4670' } }).replace(/</g, '\\u003c')},handler:async(r)=>{document.querySelector('button').textContent='Checking your payment…';try{await fetch(location.pathname+'/verify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(r)})}finally{${back}}},modal:{ondismiss:()=>{${back}}}).open();
document.querySelector('button').onclick=open;open();</script>`
      : `<script>document.querySelector('button').onclick=async()=>{await fetch(location.pathname+'/simulate',{method:'POST'});${back}}</script>`;
    res.type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pay ${esc(amount)}</title>
<style>body{font-family:sans-serif;text-align:center;padding:32px;color:#1F2A3A}button,a{display:block;width:100%;box-sizing:border-box;padding:16px;margin-top:14px;border-radius:30px;font-size:17px;border:0;background:#2E4670;color:#fff;text-decoration:none}a{background:#E6EDF8;color:#2E4670}</style>
<h2>${esc(orderNumber(o.number))}</h2><h1>${esc(amount)}</h1>
${o.paymentMode === 'simulated' ? '<p><b>TEST PAYMENT.</b> Razorpay keys are not set up, so no money moves.</p><button>Simulate successful payment</button>' : '<button>Pay now</button>'}
<a href="${APP_LINK}">Back to the app</a>${script}`);
  }

  @Post('pay/:token/verify')
  @HttpCode(200)
  async verify(@Param('token') token: string, @Body() body: Record<string, unknown>) {
    const o = await byToken(token);
    const paymentId = String(body.razorpay_payment_id ?? '');
    const expected = hmac(env('RAZORPAY_KEY_SECRET'), `${o.gatewayOrderId}|${paymentId}`);
    if (!o.gatewayOrderId || !env('RAZORPAY_KEY_SECRET') || !sameSignature(expected, body.razorpay_signature)) throw new BadRequestException('Payment signature does not match');
    return { paid: await settleById(o, paymentId) };
  }

  @Post('pay/:token/simulate')
  @HttpCode(200)
  async simulate(@Param('token') token: string) {
    const o = await byToken(token);
    if (!simulationOn() || o.paymentMode !== 'simulated' || o.status !== 'PENDING_PAYMENT') throw new BadRequestException('Not a test payment');
    await confirm(o.id, `sim_${o.number}`);
    return { paid: true };
  }

  @Post('webhooks/razorpay')
  @HttpCode(200)
  async webhook(@Req() req: RawBodyRequest<Request>, @Headers('x-razorpay-signature') signature: string) {
    const secret = env('RAZORPAY_WEBHOOK_SECRET');
    if (!secret || !req.rawBody || !sameSignature(hmac(secret, req.rawBody), signature)) throw new BadRequestException('Bad signature');
    const payment = (req.body as { payload?: { payment?: { entity?: Payment } } }).payload?.payment?.entity;
    const o = payment ? await db.order.findUnique({ where: { gatewayOrderId: payment.order_id } }) : null;
    // confirm() ignores repeats, so a redelivered webhook changes nothing.
    if (o && payment) await settle(o, payment);
    return { ok: true };
  }
}
