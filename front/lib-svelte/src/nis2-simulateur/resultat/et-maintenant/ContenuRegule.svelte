<script lang="ts">
  import DsfrBadge from '@lab-anssi/ui-kit/dsfr/DsfrBadge.svelte';
  import { onMount } from 'svelte';
  import { cubicOut } from 'svelte/easing';
  import { Tween } from 'svelte/motion';

  import { récupèreStatistiquesMSC } from '@passerelles/statistiquesMSC';
  import { détecteMédia, requêteMédiaMouvementRéduit } from '@utils/rendu.svelte';

  import Lien from '../../../ui/Lien.svelte';
  import IllustrationRégulé from './IllustrationRegule.svelte';

  const mouvementRéduit = détecteMédia(requêteMédiaMouvementRéduit);
  const nombreOrganisationsAccompagnées = new Tween(0, { easing: cubicOut });
  const nombreAffiché = $derived(Math.round(nombreOrganisationsAccompagnées.current / 100) * 100);

  onMount(async () => {
    const { démarchesDeSécurisationArrondies } = await récupèreStatistiquesMSC();
    await nombreOrganisationsAccompagnées.set(démarchesDeSécurisationArrondies, {
      duration: mouvementRéduit.correspond ? 0 : 2000,
    });
  });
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
  <li>
    <div class="titre-securisation">
      <DsfrBadge
        label={`+${nombreAffiché} organisations déjà accompagnées 🚀`}
        type="accent"
        accent="green-bourgeon"
        size="sm"
      ></DsfrBadge>
      <h3 class="texte-article-lg">Sécuriser concrètement votre organisation</h3>
    </div>
    <p class="texte-standard-md">
      Simplifiez votre démarche de mise en conformité NIS 2 avec notre parcours de sécurisation. 58 mesures basées sur
      le ReCyF (Référentiel Cyber France) pour vous protéger des 5 risques cyber les plus courants.
    </p>

    <div class="actions">
      <Lien
        apparence="bouton"
        libelle="Je commence à sécuriser"
        taille="md"
        iconeADroite
        icone="arrow-right-circle-fill"
        href="/parcours-complet?pageSource=simulateur-nis2"
      />
      <Lien
        apparence="bouton"
        libelle="En savoir plus"
        taille="md"
        type="tertiaire-sans-bordure"
        href="/parcours-securisation-complet"
      />
    </div>

    <IllustrationRégulé />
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

      & + li {
        margin-top: 2rem;
        padding-top: 2rem;
        border-top: 1px solid var(--border-default-grey);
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

      .titre-securisation,
      .actions {
        display: flex;
        align-items: flex-start;
      }

      .titre-securisation {
        flex-direction: column;
        gap: 0.5rem;
      }

      .actions {
        flex-wrap: wrap;
        gap: 1rem;
        padding-top: 0.5rem;
      }
    }
  }
</style>
