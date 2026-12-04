<script lang="ts">
  import CarteDepartements from '$msc/graphiques/CarteDepartements.svelte';
  import CarteDonnees from '$msc/graphiques/CarteDonnees.svelte';
  import { formateDate, formateNombre, libelléDuSeuil } from '$msc/observatoire/formatage';
  import { estSecretStatistique, type DonnéesObservatoire, type TotalDépartement } from '$msc/passerelles/observatoire';

  import { enPropriétéWebC } from '@plateforme/webComponent';

  interface Props {
    cyberdépartsValidés: DonnéesObservatoire['organisations']['cyberdépartsValidés'];
    complétions: DonnéesObservatoire['organisations']['complétions'];
  }

  let { cyberdépartsValidés, complétions }: Props = $props();

  type Indicateur = {
    libellé: string;
    nom: string;
    total: number;
    parDépartement: TotalDépartement[];
  };

  const indicateurs: (Indicateur | { libellé: string; nom: string; secretStatistique: true })[] = $derived([
    {
      libellé: 'Cyberdépart validé',
      nom: 'Cyberdépart validé',
      ...(estSecretStatistique(cyberdépartsValidés)
        ? { secretStatistique: true as const }
        : { total: cyberdépartsValidés.total, parDépartement: cyberdépartsValidés.parDépartement }),
    },
    ...complétions.parSeuil.map((parSeuil) => ({
      libellé: libelléDuSeuil(parSeuil.seuil),
      nom: `Complétion ${libelléDuSeuil(parSeuil.seuil)}`,
      ...(estSecretStatistique(parSeuil)
        ? { secretStatistique: true as const }
        : { total: parSeuil.total, parDépartement: parSeuil.parDépartement }),
    })),
  ]);

  let indexIndicateur = $state(0);

  const indicateur = $derived(indicateurs[indexIndicateur]);
  const départementsCommuniqués = $derived(
    estSecretStatistique(indicateur)
      ? []
      : indicateur.parDépartement.flatMap((département) => (estSecretStatistique(département) ? [] : [département]))
  );
  const départementsRenseignés = $derived(
    départementsCommuniqués.filter(({ total }) => total > 0).toSorted((a, b) => b.total - a.total)
  );
  const segments = $derived(
    indicateurs.map(({ libellé }, index) => ({
      id: `indicateur-carte-${index}`,
      name: 'indicateur-carte',
      label: libellé,
      value: index,
    }))
  );
</script>

<CarteDonnees
  id="repartition-geographique"
  titre="Répartition géographique du parcours de sécurisation"
  source={cyberdépartsValidés.source}
  date={cyberdépartsValidés.date ? formateDate(cyberdépartsValidés.date) : undefined}
  tableau={{
    colonnes: ['Département', indicateur.nom],
    lignes: départementsRenseignés.map(({ code, nom, total }) => [`${nom} (${code})`, formateNombre(total)]),
  }}
>
  {#snippet réglages()}
    <dsfr-segmented
      size="sm"
      legend="Indicateur affiché sur la carte"
      no-legend
      elements={enPropriétéWebC(segments)}
      value={indexIndicateur}
      onvaluechanged={(e: CustomEvent<number>) => (indexIndicateur = e.detail)}
    ></dsfr-segmented>
  {/snippet}
  {#if estSecretStatistique(indicateur)}
    <p class="message">Pas assez de données pour afficher un résultat avec ces filtres.</p>
  {:else}
    <CarteDepartements totaux={départementsCommuniqués} nom={indicateur.nom} totalNational={indicateur.total} />
  {/if}
</CarteDonnees>

<style lang="scss">
  .message {
    color: var(--text-mention-grey);
    text-align: center;
    padding: 1rem 0;
    margin: 0;
  }
</style>
