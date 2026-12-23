<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity';

  import CaseACocher from '@ui/CaseACocher.svelte';
  import Etapier from '@ui/Etapier.svelte';
  import MiseEnExergue from '@ui/MiseEnExergue.svelte';

  import { libellesSecteursActivite } from '../../../../../back/src/metier/nis2-simulateur/LibellesSecteursActivite';
  import type { SecteurActivite } from '../../../../../back/src/metier/nis2-simulateur/SecteurActivite.definitions';
  import Etape from './Etape.svelte';
  import PrecedentSuivant from './PrecedentSuivant.svelte';
  import { TitresEtapes } from './TitresEtapes';

  interface Props {
    onsuivant: (reponse: SecteurActivite[]) => void;
  }

  let { onsuivant }: Props = $props();
  let reponse: SvelteSet<SecteurActivite> = new SvelteSet<SecteurActivite>();

  const bascule = (secteur: SecteurActivite) => {
    if (reponse.has(secteur)) reponse.delete(secteur);
    else reponse.add(secteur);
  };

  const valide = () => {
    onsuivant([...reponse]);
  };
</script>

<Etape>
  <Etapier
    titreEtapeCourante={TitresEtapes['secteursActivite']}
    etapeCourante={5}
    nombreEtapes={6}
    cacheTitreEtapeSuivante
  />

  <p>Dans quels secteurs d'activités votre organisation produit-elle des biens et/ou des services&#8239;?</p>

  <MiseEnExergue
    taille="sm"
    texte="Il a été observé que certaines entités, lors de leur
        utilisation du simulateur, sélectionnent le secteur
        d'activité d'entités dont elles sont les
        fournisseurs ou les sous-traitants au lieu du secteur de
        réalisation de leurs propres activités.
        À titre d'exemple, un fournisseur de turbine
        d'éolienne, pouvant se considérer comme étant du secteur
        «&nbsp;Énergie&nbsp;», sera en réalité associé au secteur
        «&nbsp;Fabrication&nbsp;» (correspondant à l'industrie
        manufacturière) selon le prisme établi par la directive
        NIS&nbsp;2.
        Une telle confusion fausse les résultats du test. Les entités
        utilisant le simulateur sont donc invitées à renseigner les
        différentes rubriques avec le plus grand soin, avec un focus
        particulier sur le secteur Fabrication qui regroupe plus de
        500 activités distinctes."
  />

  {#each Object.entries(libellesSecteursActivite) as [id, label] (id)}
    <div class="case">
      <CaseACocher
        id={`checkbox-${id}`}
        taille="sm"
        libellé={label}
        coché={reponse.has(id as SecteurActivite)}
        surChangement={() => bascule(id as SecteurActivite)}
      />
    </div>
  {/each}

  <PrecedentSuivant
    message="Sélectionnez au moins une réponse"
    onsuivant={valide}
    suivantdisabled={reponse.size === 0}
  />
</Etape>

<style lang="scss">
  .case {
    margin-bottom: 8px;
  }
</style>
