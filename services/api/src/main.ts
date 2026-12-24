import 'reflect-metadata';

import { Controller, Get, Module, NotFoundException, Param, Res } from '@nestjs/common';
import { APP_GUARD, NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { SkipThrottle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { Response } from 'express';

import { AdminController } from './admin';
import { CustomerController } from './customer';
import { sweep } from './orders';
import { PaymentsController } from './payments';
import { razorpayOn, simulationOn } from './pay';
import { catalogue, categories, db, env, seed } from './shop';
import { ProductsController } from './products';

@Controller()
class HealthController {
  @Get('catalog')
  async catalog() {
    return { categories: await categories(), products: await catalogue() };
  }

  /** A photo never changes under its name, so phones keep it. */
  @Get('photos/:name')
  @SkipThrottle()
  async photo(@Param('name') name: string, @Res() res: Response) {
    const p = await db.photo.findUnique({ where: { name } });
    if (!p) throw new NotFoundException('No such photo');
    res.type('jpg').set('Cache-Control', 'public, max-age=31536000, immutable').send(Buffer.from(p.bytes));
  }

  @Get('health')
  health() {
    return { ok: true, payments: razorpayOn() ? 'razorpay' : simulationOn() ? 'simulated' : 'off', testProduct: env('TEST_PRODUCT') === '1' };
  }
}

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60000, limit: 300 }])],
  controllers: [HealthController, CustomerController, PaymentsController, AdminController, ProductsController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
class AppModule {}

async function main() {
  await seed();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true, logger: ['error', 'warn'] });
  app.useBodyParser('json', { limit: '8mb' });
  // Behind a host's proxy, so rate limits count each caller and not the proxy.
  if (env('TRUST_PROXY')) app.set('trust proxy', Number(env('TRUST_PROXY')));
  setInterval(() => void sweep(), 60000);
  // Only this computer can reach it unless HOST is set (an iPhone on Wi-Fi needs HOST=0.0.0.0).
  await app.listen(Number(env('PORT') || 4000), env('HOST') || '127.0.0.1');
  console.log(`API on http://localhost:${env('PORT') || 4000}  ·  admin at /admin`);
}
void main();
