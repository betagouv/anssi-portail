import { Linter } from 'eslint';
import svelte from 'eslint-plugin-svelte';
import { describe, expect, it } from 'vitest';

import reglesEslint from '../src/index.js';

const configurations = {
  html: reglesEslint.configs.html,
  md: reglesEslint.configs.markdown,
  svelte: [...svelte.configs.base, ...reglesEslint.configs.svelte],
};

const corriger = (code: string, format: keyof typeof configurations, fichier = `src/exemple.${format}`) =>
  new Linter().verifyAndFix(code, configurations[format], { filename: fichier });

describe('Césures des mots en cyber', () => {
  it.each([
    ['Cyberattaques', 'Cyber&shy;attaques'],
    ['CYBERSÉCURITÉ', 'CYBER&shy;SÉCURITÉ'],
    ['cybermenaces', 'cyber&shy;menaces'],
    ['cyberharcèlement', 'cyber&shy;harcèlement'],
    ['cyberdéfense', 'cyber&shy;défense'],
    ['cybercriminels, Cybercriminelles', 'cyber&shy;criminels, Cyber&shy;criminelles'],
    ['cyberespace', 'cyber&shy;espace'],
    ['Cybermalveillance', 'Cyber&shy;malveillance'],
    ['cybers&eacute;curit&eacute;', 'cyber&shy;s&eacute;curit&eacute;'],
  ])('insère une césure dans %s', (source, attendu) => {
    expect(corriger(`<p>${source}</p>`, 'html')).toMatchObject({ output: `<p>${attendu}</p>`, messages: [] });
    expect(corriger(`<p>${attendu}</p>`, 'html').fixed).toBe(false);
  });

  it.each([
    [
      'html',
      '<a href="/cyberattaques" title="Cyberattaque">Cyber&shy;attaque</a>',
      '<a href="/cyberattaques" title="Cyber&shy;attaque">Cyber&shy;attaque</a>',
    ],
    [
      'md',
      '[**Cyberattaques**](/cyberattaques) et `Cyberattaque`',
      '[**Cyber&shy;attaques**](/cyberattaques) et `Cyberattaque`',
    ],
    [
      'svelte',
      '<script>const titre = "Cyberattaque";</script><p id="Cyberattaque">Cyberattaque {"Cyberattaque"}</p>',
      '<script>const titre = "Cyberattaque";</script><p id="Cyberattaque">Cyber&shy;attaque {"Cyber\\u00ADattaque"}</p>',
    ],
    [
      'svelte',
      '<a href={condition ? "/Cyberattaque" : "Cyberattaque"} title={"Cyberattaque"} />',
      '<a href={condition ? "/Cyberattaque" : "Cyberattaque"} title={"Cyber\\u00ADattaque"} />',
    ],
    [
      'svelte',
      '<Composant accroche="Cyberattaque" data-identifiant="Cyberattaque" />',
      '<Composant accroche="Cyber&shy;attaque" data-identifiant="Cyberattaque" />',
    ],
  ] as const)('corrige le texte %s', (format, source, attendu) => {
    expect(corriger(source, format)).toMatchObject({ output: attendu, messages: [] });
    expect(corriger(attendu, format).fixed).toBe(false);
  });

  it.each([
    [
      'html',
      '<p>Cyberdépart, CyberEnJeux, précyberattaque, cyberattaques2026, Cybermalveillance.gouv.fr et https://exemple.fr/cyberattaques</p>',
    ],
    ['html', '<pre>Cyberattaque</pre><p>{{ "Cyberattaque" }}</p>'],
    ['html', '<p>Cyber&#173;attaque, Cyber&#xAD;attaque et Cyber\u00ADattaque</p>'],
    ['html', '<img src="Cyberattaque" id="Cyberattaque" alt="Cyber&shy;attaque">'],
    ['svelte', '<script>const titre = "Cyberattaque";</script>'],
  ] as const)('préserve le contexte %s', (format, source) => {
    expect(corriger(source, format)).toMatchObject({ output: source, fixed: false, messages: [] });
  });
});
