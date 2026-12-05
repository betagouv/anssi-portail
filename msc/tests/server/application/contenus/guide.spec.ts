import { contenus } from '#server/application/contenus/contenus';
import { configurationDeTestDuServeur } from '#tests/support/fauxObjets';
import { guideZeroTrust } from '#tests/support/objetsPretsALEmploi';
import { EntrepotGuideMemoire } from '#tests/support/persistance/entrepotGuideMemoire';
import { beforeEach, describe, expect, it } from 'vitest';

describe('Le détail d’un guide', () => {
  let service: ReturnType<typeof contenus>;
  let entrepotGuide: EntrepotGuideMemoire;

  beforeEach(async () => {
    entrepotGuide = new EntrepotGuideMemoire();

    await entrepotGuide.ajoute(guideZeroTrust());
    service = contenus({
      ...configurationDeTestDuServeur,

      entrepotGuide,
    });
  });

  it('renvoie les détails du guide', async () => {
    const résultat = await service.guide('zero-trust');

    const guide = résultat?.guideInitial;
    expect(guide?.id).toBe('zero-trust');
    expect(guide?.nom).toBe('Zero Trust');
    expect(guide?.description).toBe(
      '<p>Avec l’accroissement des usages liés au télétravail, à la pratique du « Bring Your Own Device » (BYOD) et aux accès hétérogènes à des services on-premise ou dans le cloud, les produits dérivés du modèle Zero Trust sont promus par les éditeurs.</p><p> Les produits dits Zero Trust sont vus comme des solutions permettant de pallier certaines limitations des mesures traditionnelles telles que la protection des flux par VPN ou le filtrage réseau par des pares-feux périmétriques. Bien souvent, les modèles Zero Trust et de défense périmétrique sont opposés alors qu’ils sont complémentaires et partagent de nombreux principes communs. Ainsi le modèle Zero Trust doit être inclus dans une stratégie de défense en profondeur et il ne doit en aucun cas être vu comme un remplacement d’une défense périmétrique.</p><p> Le principal objectif de ce modèle est de réduire la confiance implicite accordée à un sujet souhaitant accéder au système d’information (SI). Il apporter un éclairage complémentaire à l’avis scientifique et technique de l’ANSSI publié en 2021 sur le modèle Zero Trust et sur la manière dont il peut être mis en œuvre progressivement dans le cadre d’une stratégie de défense en profondeur.</p>'
    );
    expect(guide?.image).toEqual({
      petite: '/documents-guides/zero-trust/588.avif',
      grande: '/documents-guides/zero-trust/origine.avif',
    });
    expect(guide?.langue).toBe('FR');
    expect(guide?.thematique).toBe('Les essentiels');
    expect(guide?.collections).toEqual(['Les essentiels']);
    expect(guide?.lienCourt).toBe('https://cyber.gouv.fr/fondamentaux-zero-trust');
  });

  it('ignore un guide inconnu', async () => {
    const résultat = await service.guide('slug-de-guide-inconnu');

    expect(résultat).toBeUndefined();
  });

  it('propage les erreurs de l’entrepôt', async () => {
    entrepotGuide.parId = () => {
      throw new Error('Erreur technique');
    };
    await expect(service.guide('zero-trust')).rejects.toThrow('Erreur technique');
  });

  it('renvoie les documents du guide', async () => {
    const résultat = await service.guide('zero-trust');

    expect(résultat?.guideInitial.documents).toEqual([
      {
        libelle: 'Les Fondamentaux de l&#039;ANSSI - Zero Trust - v1.0',
        url: 'http://localhost/documents-guides/anssi-fondamentaux-zero-trust-v1.0.pdf',
      },
    ]);
  });
});
