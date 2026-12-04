import { execFileSync } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { compileString } from 'sass';

const racineFront = new URL('../front/', import.meta.url);
const dossierStatique = new URL('./static/', import.meta.url);

await rm(dossierStatique, { recursive: true, force: true });
await mkdir(dossierStatique, { recursive: true });
await Promise.all(
  ['assets', 'scripts', 'favicon.ico', 'llms.txt', 'robots.txt'].map((chemin) =>
    cp(new URL(chemin, racineFront), new URL(chemin, dossierStatique), { recursive: true })
  )
);

const sourcesStyles = new URL('assets/styles/', racineFront);
const sortieStyles = new URL('assets/styles/', dossierStatique);
for (const fichier of await readdir(sourcesStyles)) {
  if (!fichier.endsWith('.scss')) continue;

  const source = new URL(fichier, sourcesStyles);
  const contenu = await readFile(source, 'utf8');
  const frontMatter = /^---\r?\n---\r?\n/;
  if (frontMatter.test(contenu)) {
    const { css } = compileString(contenu.replace(frontMatter, ''), { url: source });
    await writeFile(new URL(fichier.replace(/\.scss$/, '.css'), sortieStyles), css);
  }
  await rm(new URL(fichier, sortieStyles));
}

execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--mode', process.argv[2] ?? 'production'], {
  stdio: 'inherit',
});
