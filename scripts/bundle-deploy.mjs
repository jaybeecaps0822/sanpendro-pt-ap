import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const rootDir = process.cwd();
const outDir = path.join(rootDir, 'dist');
const publicOutDir = path.join(outDir, 'public');
const webDistDir = path.join(rootDir, 'apps', 'web', 'dist');

fs.mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [path.join(rootDir, 'apps', 'api', 'src', 'index.ts')],
  outfile: path.join(outDir, 'server.cjs'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  sourcemap: false,
  logLevel: 'info',
  alias: {
    '@apex/shared': path.join(rootDir, 'packages', 'shared', 'src', 'index.ts'),
  },
  external: ['@prisma/client'],
});

if (!fs.existsSync(webDistDir)) {
  throw new Error(`Expected built frontend at ${webDistDir}`);
}

fs.rmSync(publicOutDir, { recursive: true, force: true });
fs.cpSync(webDistDir, publicOutDir, { recursive: true });

console.log(`Bundled server -> ${path.relative(rootDir, path.join(outDir, 'server.cjs'))}`);
console.log(`Copied frontend -> ${path.relative(rootDir, publicOutDir)}`);
