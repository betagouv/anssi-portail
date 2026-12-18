import { describe, expect, it } from 'vitest';

import { créeDonnéesInitiales } from '@generateur-pssi/etat/donneesInitiales';
import { secteurNis2ParCodeSecteur } from '@generateur-pssi/preremplissage/correspondanceSecteurs';
import { préremplisDepuisProfil } from '@generateur-pssi/preremplissage/preremplisDepuisProfil';
import { libellésSecteursActivitéNis2 } from '@generateur-pssi/referentiels/secteurs';

describe('Le préremplissage du formulaire à partir du profil', () => {
  it("reprend le nom et le secteur de l'organisation quand les champs sont vides", () => {
    const données = créeDonnéesInitiales();

    const champs = préremplisDepuisProfil(données, { nomOrganisation: 'Mairie de Lyon', codeSecteur: 'COLLECTIVITES' });

    expect(données.organisation.nom).toBe('Mairie de Lyon');
    expect(données.organisation.secteurs).toEqual(['Administration publique']);
    expect(champs).toEqual(['nom', 'secteurs']);
  });

  it('ne remplace pas un nom déjà saisi', () => {
    const données = créeDonnéesInitiales();
    données.organisation.nom = 'Ma saisie';

    const champs = préremplisDepuisProfil(données, { nomOrganisation: 'Mairie de Lyon', codeSecteur: 'O' });

    expect(données.organisation.nom).toBe('Ma saisie');
    expect(champs).toEqual(['secteurs']);
  });

  it('ne remplace pas des secteurs déjà cochés', () => {
    const données = créeDonnéesInitiales();
    données.organisation.secteurs = ['Énergie'];

    const champs = préremplisDepuisProfil(données, { nomOrganisation: 'Mairie de Lyon', codeSecteur: 'O' });

    expect(données.organisation.secteurs).toEqual(['Énergie']);
    expect(champs).toEqual(['nom']);
  });

  it('considère un nom fait uniquement d’espaces comme vide', () => {
    const données = créeDonnéesInitiales();
    données.organisation.nom = '   ';

    préremplisDepuisProfil(données, { nomOrganisation: '  Mairie de Lyon ' });

    expect(données.organisation.nom).toBe('Mairie de Lyon');
  });

  it("laisse les secteurs vides quand le secteur de l'organisation n'a pas de correspondance", () => {
    const données = créeDonnéesInitiales();

    const champs = préremplisDepuisProfil(données, { nomOrganisation: 'Acme', codeSecteur: 'J' });

    expect(données.organisation.secteurs).toEqual([]);
    expect(champs).toEqual(['nom']);
  });

  it("ne fait rien sans profil ou sans informations d'organisation", () => {
    const données = créeDonnéesInitiales();
    const organisationInitiale = structuredClone(données.organisation);

    expect(préremplisDepuisProfil(données, undefined)).toEqual([]);
    expect(préremplisDepuisProfil(données, {})).toEqual([]);
    expect(données.organisation).toEqual(organisationInitiale);
  });

  it('ne propose que des secteurs qui existent dans le formulaire', () => {
    for (const libellé of Object.values(secteurNis2ParCodeSecteur)) {
      expect(libellésSecteursActivitéNis2).toContain(libellé);
    }
  });
});
