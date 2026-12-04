import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';

await rm(new URL('./static/assets/styles/', import.meta.url), { recursive: true, force: true });
execFileSync('pnpm', ['styles'], { stdio: 'inherit' });

execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--mode', process.argv[2] ?? 'production'], {
  stdio: 'inherit',
});
