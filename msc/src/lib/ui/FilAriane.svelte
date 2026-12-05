<script module lang="ts">
  export type PropsFilAriane = Props;
</script>

<script lang="ts">
  import { DsfrBreadcrumb } from '@lab-anssi/ui-kit';

  import { utiliseProfil } from '$lib/profils/profil.store';

  import { fabriqueFilAriane, type PropriétésFilAriane } from './filAriane';

  type Props = {
    propriétésFilAriane: PropriétésFilAriane;
    fondSombre?: boolean;
  };

  const { propriétésFilAriane, fondSombre = false }: Props = $props();
  const profil = utiliseProfil();
  const segments = $derived(fabriqueFilAriane(propriétésFilAriane, !!$profil));
  const id = $props.id();
</script>

<DsfrBreadcrumb
  {id}
  inverse={fondSombre}
  buttonLabel="Voir le fil d'Ariane"
  buttonAriaLabel="Fil d’Ariane"
  segments={segments.map((segment) => ({ ...segment, id: `${id}-${segment.id}` }))}
/>
