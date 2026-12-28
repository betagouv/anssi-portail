<script lang="ts">
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';

  import { clic } from '@directives/actions.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';
  import Etapier from '@ui/Etapier.svelte';
  import Icone from '@ui/Icone.svelte';
  import MiseEnExergue from '@ui/MiseEnExergue.svelte';

  import type { Activite } from '../../../../../back/src/metier/nis2-simulateur/Activite.definitions';
  import { activitesParSecteurEtSousSecteur } from '../../../../../back/src/metier/nis2-simulateur/Activite.operations';
  import { libellesActivites } from '../../../../../back/src/metier/nis2-simulateur/LibellesActivites';
  import { libellesSecteursActivite } from '../../../../../back/src/metier/nis2-simulateur/LibellesSecteursActivite';
  import { libellesSousSecteursActivite } from '../../../../../back/src/metier/nis2-simulateur/LibellesSousSecteursActivite';
  import { listeDescriptionsActivites } from '../../../../../back/src/metier/nis2-simulateur/ListeDescriptionsActivites';
  import type { SecteurSimple } from '../../../../../back/src/metier/nis2-simulateur/SecteurActivite.definitions';
  import type { SousSecteurActivite } from '../../../../../back/src/metier/nis2-simulateur/SousSecteurActivite.definitions';
  import { secteurDe } from '../../../../../back/src/metier/nis2-simulateur/SousSecteurActivite.operations';
  import DescriptionActivite from './DescriptionActivite.svelte';
  import Etape from './Etape.svelte';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  type SecteurAvecActivite = SecteurSimple | SousSecteurActivite;

  function libelleSecteurOuSousSecteur(s: SecteurAvecActivite) {
    const estSousSecteur = Object.keys(libellesSousSecteursActivite).includes(s);

    if (!estSousSecteur) return libellesSecteursActivite[s as SecteurSimple];

    const secteurAssocie = secteurDe(s as SousSecteurActivite);
    const racine = libellesSecteursActivite[secteurAssocie];
    const detail = libellesSousSecteursActivite[s as SousSecteurActivite];
    return `${racine} / ${detail}`;
  }

  function unSecteurEstSansReponse(
    reponse: SvelteMap<SecteurAvecActivite, Activite[]>,
    secteursAttendus: SecteurAvecActivite[]
  ) {
    const choixActivites: Activite[][] = [...reponse.values()];
    if (choixActivites.length !== secteursAttendus.length) return true;
    return choixActivites.some((sousSecteur) => sousSecteur.length === 0);
  }

  interface Props {
    secteursChoisis: SecteurAvecActivite[];
    onsuivant: (reponse: Activite[]) => void;
  }

  let { secteursChoisis, onsuivant }: Props = $props();

  let reponse: SvelteMap<SecteurAvecActivite, Activite[]> = new SvelteMap<SecteurAvecActivite, Activite[]>();
  let descriptionsVisibles: SvelteSet<Activite> = new SvelteSet<Activite>();

  const estChoisie = (secteur: SecteurAvecActivite, activite: Activite) =>
    reponse.get(secteur)?.includes(activite) ?? false;

  const bascule = (secteur: SecteurAvecActivite, activite: Activite) => {
    if (!estChoisie(secteur, activite)) {
      reponse.set(secteur, [...(reponse.get(secteur) ?? []), activite]);
    } else {
      reponse.set(
        secteur,
        reponse.get(secteur)!.filter((i) => i !== activite)
      );
    }
  };

  const valide = () => {
    const toutesLesActivites = [...reponse.values()].flat();
    onsuivant(toutesLesActivites);
  };
</script>

<Etape>
  <Etapier titreEtapeCourante={TitresEtapes['activites']} etapeCourante={6} nombreEtapes={6} cacheTitreEtapeSuivante />

  <p>Quelles sont les activités pratiquées dans les secteurs sélectionnés&#8239;?</p>

  <MiseEnExergue
    taille="sm"
    texte="Cliquez sur les info-bulles pour obtenir plus d’informations sur les définitions des activités."
  />

  {#each secteursChoisis as s (s)}
    <div>
      <p><b>{libelleSecteurOuSousSecteur(s)}</b></p>
      {#each activitesParSecteurEtSousSecteur[s] as activite (activite)}
        {const avecDescription = $derived(listeDescriptionsActivites[activite].length > 0)}

        <div class="ligne-activite">
          <div class="etage-checkbox">
            <CaseACocher
              id={`checkbox-${s}-${activite}`}
              taille="sm"
              libellé={libellesActivites[activite]}
              coché={estChoisie(s, activite)}
              surChangement={() => bascule(s, activite)}
            />
            {#if avecDescription}
              <span
                class="icone-activite"
                {@attach clic(() => {
                  if (descriptionsVisibles.has(activite)) descriptionsVisibles.delete(activite);
                  else descriptionsVisibles.add(activite);
                })}
              >
                <Icone nom="information-line" taille="sm" />
              </span>
            {/if}
          </div>

          {#if avecDescription && descriptionsVisibles.has(activite)}
            <div class="description-activite">
              <DescriptionActivite {activite} />
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/each}

  <PrecedentSuivant
    message="Sélectionnez au moins une réponse par secteur"
    onsuivant={valide}
    suivantdisabled={unSecteurEstSansReponse(reponse, secteursChoisis)}
  />
</Etape>

<style lang="scss">
  .ligne-activite {
    margin-bottom: 8px;

    &:last-child {
      margin-bottom: 28px;
    }

    .etage-checkbox {
      display: flex;
      flex-direction: row;
      gap: 12px;
      justify-content: space-between;
      align-items: start;

      .icone-activite {
        cursor: pointer;
      }
    }

    .description-activite {
      margin-top: 12px;
    }
  }
</style>
