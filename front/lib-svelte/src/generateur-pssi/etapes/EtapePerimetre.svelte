<script lang="ts">
  import ChampTexte from '@ui/ChampTexte.svelte';
  import Lien from '@ui/Lien.svelte';

  import ChampTexteLong from '../../ui/ChampTexteLong.svelte';
  import CarteFormulaire from '../composants/CarteFormulaire.svelte';
  import ChampAffichable from '../composants/ChampAffichable.svelte';
  import type { DonnéesPssi } from '../etat/etatPssi.types';
  import { libellésSecteursActivitéNis2 } from '../referentiels/secteurs';

  type Props = {
    données: DonnéesPssi;
  };

  const { données }: Props = $props();

  const optionsSecteurs = libellésSecteursActivitéNis2.map((secteur, index) => ({
    id: `secteur-${index}`,
    value: secteur,
    label: secteur,
  }));

  const optionsRéglementations = [
    { id: 'reglementation-rgpd', value: 'rgpd', label: 'RGPD (données personnelles)' },
    { id: 'reglementation-nis2-importante', value: 'nis2-importante', label: 'Entité importante (NIS 2)' },
    { id: 'reglementation-nis2-essentielle', value: 'nis2-essentielle', label: 'Entité essentielle (NIS 2)' },
    { id: 'reglementation-dora', value: 'dora', label: 'Règlement DORA' },
    { id: 'reglementation-hds', value: 'hds', label: 'Hébergement de données de santé (HDS)' },
    {
      id: 'reglementation-referentiels-etat',
      value: 'referentiels-etat',
      label: 'Référentiels de l’État : RGS, SecNumCloud, PGSSI-S selon le cas',
    },
  ];

  const valeursRéglementations = $derived.by(() => {
    const { rgpd, nis2, dora, hds, référentielsÉtat } = données.organisation.réglementations;
    return [
      rgpd && 'rgpd',
      nis2 && `nis2-${nis2}`,
      dora && 'dora',
      hds && 'hds',
      référentielsÉtat && 'referentiels-etat',
    ].filter((valeur): valeur is string => !!valeur);
  });

  // Le sélecteur ne gère pas les exclusions : on les applique ici et on le recrée quand on corrige sa sélection.
  let versionSélecteurRéglementations = $state(0);

  const changeRéglementations = (sélection: string[]) => {
    const réglementations = données.organisation.réglementations;
    const nis2Précédent = réglementations.nis2;
    const sélectionNis2 = sélection.filter((valeur) => valeur.startsWith('nis2-'));
    const nouvelleValeurNis2 = sélectionNis2.find((valeur) => valeur !== `nis2-${nis2Précédent}`);
    const nis2 = (nouvelleValeurNis2 ?? sélectionNis2[0] ?? '').replace('nis2-', '') as typeof réglementations.nis2;

    réglementations.nis2 = nis2;
    réglementations.dora = sélection.includes('dora');
    réglementations.hds = sélection.includes('hds');
    réglementations.référentielsÉtat = sélection.includes('referentiels-etat');
    réglementations.rgpd = true;

    const sélectionCorrigée = !sélection.includes('rgpd') || sélectionNis2.length > 1;
    if (sélectionCorrigée) versionSélecteurRéglementations++;
  };
</script>

<p class="introduction">Définissez le périmètre de votre PSSI&nbsp;: entités, sites et activités à protéger.</p>

<CarteFormulaire titre="Votre organisation">
  <ChampTexte
    id="nom-organisation"
    nom="nom-organisation"
    libelle="Nom de l’organisation"
    bind:valeur={données.organisation.nom}
  />

  <lab-anssi-multi-select
    id="secteurs-activite"
    label="Secteurs d’activité"
    placeholder="Sélectionner une ou plusieurs options"
    options={optionsSecteurs}
    values={données.organisation.secteurs}
    onvalueschanged={(e: CustomEvent<string[]>) => (données.organisation.secteurs = e.detail)}
  ></lab-anssi-multi-select>

  {#key versionSélecteurRéglementations}
    <lab-anssi-multi-select
      id="reglementations"
      label="Sélectionnez les réglementations applicables à votre organisation"
      placeholder="Sélectionner une ou plusieurs options"
      options={optionsRéglementations}
      values={valeursRéglementations}
      onvalueschanged={(e: CustomEvent<string[]>) => changeRéglementations(e.detail)}
    ></lab-anssi-multi-select>
  {/key}

  <ChampAffichable
    libelléBouton="Ajouter une réglementation spécifique"
    déjàRenseigné={!!données.organisation.réglementations.autre}
  >
    <ChampTexteLong
      id="reglementation-specifique"
      libelle="Réglementation ou obligation spécifique"
      sousTitre="Exigences contractuelles, normes sectorielles, exigences clients (ISO 27001, TISAX, PCI DSS…)"
      lignes={2}
      bind:valeur={données.organisation.réglementations.autre}
    />
  </ChampAffichable>
</CarteFormulaire>

<CarteFormulaire titre="Entités et activités couvertes">
  <ChampTexteLong
    id="entites-et-sites"
    libelle="Entités et sites couverts"
    sousTitre="Listez les entités et sites concernés, y compris le télétravail."
    lignes={2}
    bind:valeur={données.périmètre.entitésEtSites}
  />

  <div class="activités-critiques">
    <div class="légende">
      <p class="titre">Listez les activités critiques</p>
      <p class="aide" id="aide-activites-critiques">
        Retenez les activités dont l’arrêt aurait des conséquences graves pour votre organisation. Reprenez les
        informations du fichier de la mesure
        <Lien
          href="https://messervices.cyber.gouv.fr/mesures/RECENSEMENT.1"
          libelle="Lister les activités et les systèmes à protéger en priorité"
          taille="sm"
          blank
        />.
      </p>
    </div>
    <ChampTexteLong
      id="activites-critiques"
      libelle="Listez les activités critiques"
      libelleMasque
      aideSaisie="Ex.&nbsp;: accueil des usagers, facturation, production"
      lignes={5}
      bind:valeur={données.périmètre.activitésCritiques}
    />
  </div>

  <ChampAffichable
    libelléBouton="Préciser ce qui est exclu du périmètre"
    déjàRenseigné={!!données.périmètre.exclusions}
  >
    <ChampTexteLong
      id="exclusions-perimetre"
      libelle="Exclusions du périmètre"
      sousTitre="Facultatif. Précisez ce qui n’est pas couvert et pourquoi."
      lignes={2}
      bind:valeur={données.périmètre.exclusions}
    />
  </ChampAffichable>
</CarteFormulaire>

<style lang="scss">
  .introduction {
    margin: 0;
  }

  .légende {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 8px;

    p {
      margin: 0;
    }

    .titre {
      font-size: 1rem;
      line-height: 1.5rem;
    }

    .aide {
      font-size: 0.75rem;
      line-height: 1.25rem;
      color: var(--text-mention-grey);
    }
  }
</style>
