import { derived, type Readable } from 'svelte/store';

import type { RésuméFinancement } from '../financement';
import { rechercheParRegion } from './rechercheParRegion.store';
import { rechercheParTypeFinancement } from './rechercheParTypeFinancement.store';
import { rechercheParTypeOrganisation } from './rechercheParTypeOrganisation.store';

export const filtreLesFinancements = (financements: Readable<RésuméFinancement[]>) =>
  derived(
    [financements, rechercheParRegion, rechercheParTypeFinancement, rechercheParTypeOrganisation],
    ([$financements, $rechercheParRegion, $rechercheParTypeFinancement, $rechercheParTypeOrganisation]) => {
      const resultat = $financements.filter(
        (f) => rechercheParRegion.ok(f) && rechercheParTypeFinancement.ok(f) && rechercheParTypeOrganisation.ok(f)
      );

      const typesFinancement = [...new Set($financements.map((t) => t.typesDeFinancement).flat())].sort((a, b) => {
        if (a === "Aide à l'innovation cyber") return 1;
        return a.localeCompare(b);
      });

      const typesOrganisation = [...new Set($financements.map((t) => t.entitésÉligibles).flat())].sort((a, b) => {
        if (a === 'Toutes entités publiques') return 1;
        return b.localeCompare(a);
      });

      const filtreActif =
        $rechercheParRegion.length !== 0 ||
        $rechercheParTypeFinancement.length !== 0 ||
        $rechercheParTypeOrganisation.length !== 0;

      return { resultat, typesFinancement, typesOrganisation, filtreActif };
    }
  );
