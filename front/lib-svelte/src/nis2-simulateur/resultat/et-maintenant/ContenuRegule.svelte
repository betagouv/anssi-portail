<script lang="ts">
  import Lien from '../../../ui/Lien.svelte';
</script>

<ol role="list">
  <li>
    <h3 class="texte-article-lg">Vous déclarer auprès de l'ANSSI</h3>

    <p class="texte-standard-md">
      La prochaine étape est de vous déclarer auprès de l’ANSSI en pré-enregistrant votre organisation.
    </p>

    <Lien
      apparence="bouton"
      libelle="Se pré-enregistrer"
      taille="md"
      type="secondaire"
      icone="external-link-line"
      iconeADroite
      href="https://club.ssi.gouv.fr/#/nis2/introduction"
      blank
    />
  </li>
</ol>

<style lang="scss">
  @use '../../../../../assets/styles/responsive' as *;

  ol {
    counter-reset: etape;
    list-style: none;
    margin: 0;
    padding: 0;

    li {
      counter-increment: etape;
      --taille-puce: 2rem;
      --espace-puce: 0.75rem;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1rem;
      padding: 0 0 0 calc(var(--taille-puce) + var(--espace-puce));

      @include a-partir-de(md) {
        --taille-puce: 3rem;
        --espace-puce: 1.5rem;
      }

      &::before {
        content: counter(etape) / '';
        position: absolute;
        inset-inline-start: 0;
        display: grid;
        place-items: center;
        width: var(--taille-puce);
        height: var(--taille-puce);
        border-radius: 50%;
        background-color: var(--artwork-minor-blue-france);
        color: var(--text-inverted-blue-france);
        font-size: clamp(1.125rem, 3vw, 1.5rem);
        font-weight: 700;
        line-height: 1;
      }

      h3,
      p {
        margin: 0;
      }
    }
  }
</style>
