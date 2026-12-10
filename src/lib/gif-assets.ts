import { resolve } from 'node:path';
import sharp from 'sharp';

export async function gifDimensions(file: string) {
  const extension = file.match(/^\/gif\/[^/]+\.(gif|webp)$/i)?.[1].toLowerCase();
  if (!extension) throw new Error(`Invalid animation path: ${file}`);
  const metadata = await sharp(resolve('public', file.slice(1)), { animated: true }).metadata();
  const { width } = metadata;
  const height = metadata.pageHeight ?? metadata.height;
  if (!width || !height || metadata.format !== extension) throw new Error(`Invalid animation file: ${file}`);
  return { width, height };
}
