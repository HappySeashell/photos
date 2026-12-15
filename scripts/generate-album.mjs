import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'photos.json');
const checkOnly = process.argv.includes('--check');
const imageExtensions = new Set(['.avif', '.gif', '.jpeg', '.jpg', '.png', '.webp']);

const byName = (left, right) => left.localeCompare(right, 'zh-CN', {
  numeric: true,
  sensitivity: 'base'
});

async function listAlbumDirectories() {
  const entries = await readdir(root, { withFileTypes: true });
  return entries
    .filter(entry => entry.isDirectory() && /^\d{4}$/.test(entry.name))
    .map(entry => entry.name)
    .sort(byName);
}

async function createManifest() {
  const groups = [];
  for (const name of await listAlbumDirectories()) {
    const directory = join(root, name);
    const entries = await readdir(directory, { withFileTypes: true });
    const files = entries
      .filter(entry => entry.isFile() && imageExtensions.has(extname(entry.name).toLowerCase()))
      .map(entry => entry.name)
      .sort(byName);

    const children = [];
    for (const file of files) {
      const fullPath = join(directory, file);
      let dimensions;
      try {
        dimensions = await sharp(fullPath, { failOn: 'error' }).metadata();
      } catch (error) {
        throw new Error(`Cannot read image ${relative(root, fullPath)}: ${error.message}`);
      }
      if (!dimensions.width || !dimensions.height) {
        throw new Error(`Image has invalid dimensions: ${relative(root, fullPath)}`);
      }
      children.push(`${dimensions.width}.${dimensions.height} ${file}`);
    }

    groups.push({ name, children });
  }
  return `${JSON.stringify(groups, null, 2)}\n`;
}

const generated = await createManifest();

if (checkOnly) {
  let current;
  try {
    current = await readFile(manifestPath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error('photos.json is missing. Run `pnpm run album:update`.');
    }
    throw error;
  }
  if (current.replace(/\r\n/g, '\n') !== generated) {
    throw new Error('photos.json is out of date. Run `pnpm run album:update`.');
  }
  console.log(`Album manifest is current (${JSON.parse(generated).reduce((sum, group) => sum + group.children.length, 0)} photos).`);
} else {
  const temporaryPath = `${manifestPath}.tmp`;
  try {
    await writeFile(temporaryPath, generated, 'utf8');
    await rename(temporaryPath, manifestPath);
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }
  console.log(`Updated photos.json (${JSON.parse(generated).reduce((sum, group) => sum + group.children.length, 0)} photos).`);
}
