// Catalogue management for the admin website: categories, products and their photos.
import { BadRequestException, Body, Controller, Get, HttpCode, NotFoundException, Param, Post, UseGuards } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';

import { CATEGORY_FIELDS, checkCategory, checkProduct, DYE_NAMES, FIELDS, FORMS, WORLD_NAMES } from '../../../apps/mobile/src/lib/productSchema.ts';
import { Owner } from './admin';
import { db } from './shop';

const MAX_PHOTOS = 8;
type Body_ = Record<string, unknown>;

async function categoryList() {
  return (await db.category.findMany({ orderBy: { createdAt: 'asc' } })).map((c) => ({ ...(c.data as { name: string; world: string }), id: c.id, photo: c.photo, active: c.active }));
}

async function cleanProduct(body: Body_) {
  const data = checkProduct(body, await categoryList());
  if (typeof data === 'string') throw new BadRequestException(data);
  return data as object;
}

function cleanCategory(body: Body_) {
  const data = checkCategory(body);
  if (typeof data === 'string') throw new BadRequestException(data);
  return data as object;
}

/** Re-encoded before saving, so only a real picture is ever served back. */
async function savePicture(data: unknown) {
  const file = `${randomUUID()}.jpg`;
  let bytes: Buffer;
  try {
    bytes = await sharp(Buffer.from(String(data), 'base64'), { limitInputPixels: 40_000_000 }).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 82 }).toBuffer();
  } catch {
    throw new BadRequestException('That file is not a picture');
  }
  await db.photo.create({ data: { name: file, bytes: new Uint8Array(bytes) } });
  return `/photos/${file}`;
}

async function findProduct(id: string) {
  const p = await db.product.findUnique({ where: { id } });
  if (!p) throw new NotFoundException('No such product');
  return p;
}

async function findCategory(id: string) {
  const c = await db.category.findUnique({ where: { id } });
  if (!c) throw new NotFoundException('No such category');
  return c;
}

@Controller('admin')
@UseGuards(Owner)
export class ProductsController {
  @Get('catalog')
  async all() {
    return {
      schema: { fields: FIELDS, categoryFields: CATEGORY_FIELDS, forms: FORMS, dyes: DYE_NAMES, worlds: WORLD_NAMES },
      categories: await categoryList(),
      products: await db.product.findMany({ orderBy: { createdAt: 'desc' } }),
    };
  }

  @Post('categories')
  async addCategory(@Body() body: Body_) {
    return db.category.create({ data: { id: `c-${randomUUID().slice(0, 8)}`, data: cleanCategory(body) } });
  }

  @Post('categories/:id')
  @HttpCode(200)
  async editCategory(@Param('id') id: string, @Body() body: Body_) {
    await findCategory(id);
    return db.category.update({ where: { id }, data: { data: cleanCategory(body) } });
  }

  @Post('categories/:id/active')
  @HttpCode(200)
  async categoryActive(@Param('id') id: string, @Body() body: { active?: unknown }) {
    await findCategory(id);
    return db.category.update({ where: { id }, data: { active: body.active === true } });
  }

  /** One photo per category; sending none removes it. */
  @Post('categories/:id/photo')
  @HttpCode(200)
  async categoryPhoto(@Param('id') id: string, @Body() body: { data?: unknown }) {
    await findCategory(id);
    return db.category.update({ where: { id }, data: { photo: body.data ? await savePicture(body.data) : null } });
  }

  @Post('products')
  async add(@Body() body: Body_) {
    return db.product.create({ data: { id: `p-${randomUUID().slice(0, 8)}`, data: await cleanProduct(body), stock: 0, photos: [] } });
  }

  @Post('products/:id')
  @HttpCode(200)
  async edit(@Param('id') id: string, @Body() body: Body_) {
    // Ratings aren't in the form, so an edit keeps them.
    const { rating, ratingCount } = (await findProduct(id)).data as { rating?: number; ratingCount?: number };
    return db.product.update({ where: { id }, data: { data: { ...(await cleanProduct(body)), rating, ratingCount } } });
  }

  @Post('products/:id/active')
  @HttpCode(200)
  async active(@Param('id') id: string, @Body() body: { active?: unknown }) {
    await findProduct(id);
    return db.product.update({ where: { id }, data: { active: body.active === true } });
  }

  @Post('products/:id/photos')
  @HttpCode(200)
  async upload(@Param('id') id: string, @Body() body: { data?: unknown }) {
    const p = await findProduct(id);
    if (p.photos.length >= MAX_PHOTOS) throw new BadRequestException(`At most ${MAX_PHOTOS} photos`);
    return db.product.update({ where: { id }, data: { photos: { push: await savePicture(body.data) } } });
  }

  /** The new order (and any removals), as dragged in the admin. Only this product's own photos are accepted. */
  @Post('products/:id/photo-order')
  @HttpCode(200)
  async order(@Param('id') id: string, @Body() body: { photos?: unknown }) {
    const p = await findProduct(id);
    if (!Array.isArray(body.photos) || body.photos.some((u) => !p.photos.includes(u as string))) throw new BadRequestException('Unknown photo');
    return db.product.update({ where: { id }, data: { photos: [...new Set(body.photos as string[])] } });
  }
}
