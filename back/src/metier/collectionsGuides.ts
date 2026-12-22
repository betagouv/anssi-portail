import type { Guide } from './guide.js';

const collections = [
  { nom: 'Les essentiels', slug: 'essentiels' },
  { nom: 'Les fondamentaux', slug: 'fondamentaux' },
  { nom: 'Intelligence artificielle', slug: 'ia' },
  { nom: 'Cryptographie', slug: 'cryptographie' },
  { nom: 'Systèmes industriels', slug: 'systemes-industriels' },
  { nom: 'Crise cyber', slug: 'crise-cyber' },
  { nom: 'Gestion des risques cyber', slug: 'gestion-risques-cyber' },
  { nom: 'Supervision de sécurité', slug: 'supervision-securite' },
  { nom: 'Remédiation', slug: 'remediation' },
  { nom: 'Autre', slug: 'autres-guides' },
];

export const collectionsGuidesDisponibles = (guides: Guide[]) =>
  collections
    .filter(({ nom }) => guides.some((guide) => guide.estPublie() && guide.collections.includes(nom)))
    .map(({ nom, slug }) => ({
      nom,
      libellé: nom === 'Autre' ? 'Autres guides' : nom,
      chemin: `/guides/collections/${slug}`,
    }));
