// Profile photos are checked on the server before they are stored. Anything unsure is refused.
import * as tf from '@tensorflow/tfjs';
import type * as NSFW from 'nsfwjs';
import { join } from 'node:path';
import sharp from 'sharp';

// The library's core entry, without its three bundled models.
const nsfwjs = require('nsfwjs/core') as Pick<typeof NSFW, 'load'>;
let model: Promise<NSFW.NSFWJS> | undefined;
/** Share of the picture read as porn, hentai or suggestive that is enough to refuse it. */
const LIMIT = 0.3;

// The small model only, decoded straight to bytes: the library's own loader needs over 800 MB, more than a free host has.
async function load() {
  await tf.ready();
  const dir = join(require.resolve('nsfwjs/core'), '../../models/mobilenet_v2');
  const { modelTopology, weightsManifest } = require(join(dir, 'model.min.js'));
  const bytes = Buffer.from(require(join(dir, 'group1-shard1of1.min.js')), 'base64');
  const weightData = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return nsfwjs.load(tf.io.fromMemory({ modelTopology, weightSpecs: weightsManifest[0].weights, weightData }) as never, { size: 224 });
}

export async function unsafeScore(input: Buffer) {
  model ??= load();
  const m = await model;
  const { data } = await sharp(input, { limitInputPixels: 40_000_000 }).rotate().resize(224, 224, { fit: 'cover' }).removeAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const image = tf.tensor3d(new Uint8Array(data), [224, 224, 3], 'int32');
  try {
    const found = await m.classify(image);
    return found.filter((p) => ['Porn', 'Hentai', 'Sexy'].includes(p.className)).reduce((a, p) => a + p.probability, 0);
  } finally {
    image.dispose();
  }
}

/** The stored copy: small, upright, and without the camera's location or other metadata. null = refused. */
export async function safePhoto(input: Buffer) {
  if ((await unsafeScore(input)) >= LIMIT) return null;
  const jpeg = await sharp(input).rotate().resize(320, 320, { fit: 'cover' }).jpeg({ quality: 80 }).toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`;
}
