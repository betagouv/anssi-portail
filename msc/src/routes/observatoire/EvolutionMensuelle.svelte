<script lang="ts">
  import type { PointMensuel } from '$lib/passerelles/observatoire';
  import CarteDonnees from '$lib/ui/graphiques/CarteDonnees.svelte';
  import GraphiqueLineaire from '$lib/ui/graphiques/GraphiqueLineaire.svelte';

  import { formateDate, formateNombre, libelleDuMois } from './formatage';

  interface Props {
    id: string;
    série: PointMensuel[];
    libellé: string;
    infobulle: string;
    source: string;
    date: Date | null;
    niveauTitre?: 3 | 4;
  }

  let { id, série, libellé, infobulle, source, date, niveauTitre }: Props = $props();
</script>

<CarteDonnees
  {id}
  {niveauTitre}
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
