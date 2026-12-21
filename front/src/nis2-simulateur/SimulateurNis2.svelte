<script lang="ts">
  import { Seo } from '@plateforme/seo';
  import { référence } from '@seo/donneesStructurees';
  import type { PropriétésFilAriane } from '@ui/filAriane';
  import Héros from '@ui/Heros.svelte';

  import ÉtapeActivités from './etapes/EtapeActivites.svelte';
  import ÉtapeAppartenanceUE from './etapes/EtapeAppartenanceUE.svelte';
  import ÉtapeDésignation from './etapes/EtapeDesignation.svelte';
  import ÉtapeLocalisationÉtablissementPrincipal from './etapes/EtapeLocalisationEtablissementPrincipal.svelte';
  import ÉtapeLocalisationServicesNumériques from './etapes/EtapeLocalisationServicesNumeriques.svelte';
  import ÉtapePréalable from './etapes/EtapePrealable.svelte';
  import ÉtapeSecteursActivité from './etapes/EtapeSecteursActivite.svelte';
  import ÉtapeSousSecteursActivité from './etapes/EtapeSousSecteursActivite.svelte';
  import ÉtapeTailleEntitéPrivée from './etapes/EtapeTailleEntitePrivee.svelte';
  import ÉtapeTypeStructure from './etapes/EtapeTypeStructure.svelte';
  import ÉtapeRésultat from './resultat/EtapeResultat.svelte';
  import {
    valideActivités,
    valideÉtapeAppartenanceUE,
    valideÉtapeDésignation,
    valideÉtapePréalable,
    valideLocalisationÉtablissementPrincipal,
    valideLocalisationServicesNumériques,
    valideSecteursActivité,
    valideSousSecteursActivité,
    valideTailleEntitePrivée,
    valideTypeStructure,
  } from './stores/actions';
  import { sélectionneSecteursPourSaisieActivités } from './stores/questionnaire.selecteurs.ts';
  import { questionnaireStore } from './stores/questionnaire.store';
  import { questionnaireAvecUndo } from './stores/questionnaireAvecUndo.store';
  import { estUnSecteurAvecDesSousSecteurs } from './stores/SecteurActivite.predicats';

  const propriétésFilAriane: PropriétésFilAriane = {
    feuille: 'Simulateur',
    parents: [{ nom: 'Directive NIS 2', lien: '/nis2' }],
  };
</script>

<Seo
  donnéesStructurées={({ langue, url }) => ({
    type: 'WebPage',
    entitéPrincipale: {
      '@type': 'WebApplication',
      name: 'Simulateur NIS2',
      applicationCategory: 'Cybersécurité',
      inLanguage: langue,
      publisher: référence(url, 'organization', '/'),
    },
  })}
/>

<Héros
  description="Déterminez si votre entité est régulée par la directive NIS&nbsp;2."
  format="banniere"
  {propriétésFilAriane}
  theme="clair"
  titre="Mon entité est-elle concernée&#8239;?"
/>

<div class="dsfr-container">
  {#if $questionnaireAvecUndo.etapeCourante === 'prealable'}
    <ÉtapePréalable onsuivant={() => questionnaireAvecUndo.répond(valideÉtapePréalable())} />
  {:else if $questionnaireAvecUndo.etapeCourante === 'designationOperateurServicesEssentiels'}
    <ÉtapeDésignation onsuivant={(réponse) => questionnaireAvecUndo.répond(valideÉtapeDésignation([réponse]))} />
  {:else if $questionnaireAvecUndo.etapeCourante === 'appartenanceUnionEuropeenne'}
    <ÉtapeAppartenanceUE onsuivant={(réponse) => questionnaireAvecUndo.répond(valideÉtapeAppartenanceUE([réponse]))} />
  {:else if $questionnaireAvecUndo.etapeCourante === 'typeStructure'}
    <ÉtapeTypeStructure onsuivant={(réponse) => questionnaireAvecUndo.répond(valideTypeStructure([réponse]))} />
  {:else if $questionnaireAvecUndo.etapeCourante === 'tailleEntitePrivee'}
    <ÉtapeTailleEntitéPrivée
      onsuivant={(réponse) =>
        questionnaireAvecUndo.répond(
          valideTailleEntitePrivée(
            [réponse.nombre],
            [réponse.chiffreAffaire],
            réponse.bilanFinancier ? [réponse.bilanFinancier] : []
          )
        )}
    />
  {:else if $questionnaireAvecUndo.etapeCourante === 'secteursActivite'}
    <ÉtapeSecteursActivité onsuivant={(réponse) => questionnaireAvecUndo.répond(valideSecteursActivité(réponse))} />
  {:else if $questionnaireAvecUndo.etapeCourante === 'sousSecteursActivite'}
    <ÉtapeSousSecteursActivité
      secteursChoisis={$questionnaireAvecUndo.secteurActivite.filter((s) => estUnSecteurAvecDesSousSecteurs(s))}
      onsuivant={(réponse) => questionnaireAvecUndo.répond(valideSousSecteursActivité(réponse))}
    />
  {:else if $questionnaireAvecUndo.etapeCourante === 'activites'}
    <ÉtapeActivités
      secteursChoisis={sélectionneSecteursPourSaisieActivités($questionnaireAvecUndo)}
      onsuivant={(réponse) => questionnaireAvecUndo.répond(valideActivités(réponse))}
    />
  {:else if $questionnaireAvecUndo.etapeCourante === 'localisationEtablissementPrincipal'}
    <ÉtapeLocalisationÉtablissementPrincipal
      onsuivant={(réponse) =>
        questionnaireAvecUndo.répond(
          valideLocalisationÉtablissementPrincipal(
            [réponse.paysDecision],
            réponse.paysOperation ? [réponse.paysOperation] : [],
            réponse.paysSalaries ? [réponse.paysSalaries] : []
          )
        )}
    />
  {:else if $questionnaireAvecUndo.etapeCourante === 'localisationFournitureServicesNumeriques'}
    <ÉtapeLocalisationServicesNumériques
      onsuivant={(réponse) => questionnaireAvecUndo.répond(valideLocalisationServicesNumériques(réponse))}
    />
  {:else if $questionnaireAvecUndo.etapeCourante === 'resultat'}
    <ÉtapeRésultat reponses={$questionnaireStore} />
  {/if}
</div>
