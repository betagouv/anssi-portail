<script lang="ts">
  let { prevision }: { prevision: { jour: string; heure: string } | null } = $props();
</script>

{#if prevision}
  <dsfr-container id="maintenance">
    <div class="contenu-section">
      <p>
        <span class="prevision">
          Une maintenance est prévue le {prevision.jour}
          sur MesServicesCyber, de {prevision.heure}.
        </span>
        <span>La plateforme sera inaccessible. Nous nous excusons pour la gêne occasionnée.</span>
      </p>
    </div>
  </dsfr-container>
{/if}

<style lang="scss">
  #maintenance {
    padding: 12px 0 !important;
    background-color: #ffe9e6;
    color: #b34000;
  }

  .contenu-section {
    display: flex;
    gap: 8px;

    &:before {
      content: '';
      background: url('/assets/icones/icone-danger.svg');
      min-width: 24px;
      height: 24px;
    }
  }

  p {
    margin: 0;

    .prevision {
      font-weight: bold;
    }
  }
</style>
