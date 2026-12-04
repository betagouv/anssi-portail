<script lang="ts">
  import CarteDonnees from '$msc/graphiques/CarteDonnees.svelte';
  import GraphiqueLineaire from '$msc/graphiques/GraphiqueLineaire.svelte';
  import { formateDate, formateNombre, libelleDuMois } from '$msc/observatoire/formatage';
  import type { PointMensuel } from '$msc/passerelles/observatoire';

  interface Props {
    id: string;
    série: PointMensuel[];
    libellé: string;
    infobulle: string;
    source: string;
    date: Date | null;
  }

  let { id, série, libellé, infobulle, source, date }: Props = $props();
</script>

<CarteDonnees
  {id}
  titre="Évolution par mois (cumul)"
  {infobulle}
  {source}
  date={date ? formateDate(date) : undefined}
  tableau={{
    colonnes: ['Mois', libellé],
    lignes: série.map((point) => [libelleDuMois(point.mois), formateNombre(point.valeur)]),
  }}
>
  <GraphiqueLineaire
    x={série.map((point) => libelleDuMois(point.mois))}
    y={série.map((point) => point.valeur)}
    nom={libellé}
    unite={libellé}
  />
</CarteDonnees>
