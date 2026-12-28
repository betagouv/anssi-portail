<script lang="ts">
  import DsfrFooter from '@lab-anssi/ui-kit/dsfr/DsfrFooter.svelte';

  import Lien from '@ui/Lien.svelte';

  const liensBas = [
    { label: 'À propos', href: '/a-propos', markup: 'a' },
    { label: 'Mentions légales', href: '/mentions-legales', markup: 'a' },
    { label: 'Politique de confidentialité', href: '/confidentialite', markup: 'a' },
    { label: 'Conditions générales', href: '/cgu', markup: 'a' },
    { label: 'Statistiques d’utilisation', href: '/statistiques', markup: 'a' },
    { label: 'Sécurité', href: '/securite', markup: 'a' },
    { label: 'Accessibilité : non conforme', href: '/accessibilite', markup: 'a' },
    { label: 'Protéger ma collectivité', href: '/collectivites', markup: 'a' },
    { label: 'Protéger mon entreprise', href: '/entreprises', markup: 'a' },
    { label: 'Protéger mon association', href: '/associations', markup: 'a' },
    { label: 'Parcours de sécurisation cyberdépart', href: '/parcours-cyberdepart', markup: 'a' },
    { label: 'Parcours de sécurisation complet', href: '/parcours-securisation-complet', markup: 'a' },
    { label: 'Conseils cyber', href: '/conseils-cyber', markup: 'a' },
    { label: 'Kit relais', href: '/kit-relais', markup: 'a' },
  ];
</script>

<DsfrFooter
  id="pied"
  brandLinkHref="/"
  brandLinkTitle="Retour à l'accueil du site - Mes&ZeroWidthSpace;Services&ZeroWidthSpace;Cyber - République Française"
  hasDescription
  partnerTitle=""
  bottomLinks={liensBas}
>
  <!-- svelte-ignore svelte_fragment_deprecated (Le kit UI expose encore ce slot nommé.) -->
  <svelte:fragment slot="description">
    <p>
      MesServicesCyber est la plateforme pour faciliter l'accès de tous aux services et ressources de l'ANSSI et de ses
      partenaires.
    </p>
    <p>
      Il est développé par l'<Lien
        href="https://cyber.gouv.fr/"
        taille="sm"
        blank
        libelle="Agence nationale de la sécurité des systèmes d'information"
        neutre
      />, en lien avec
      <Lien href="https://beta.gouv.fr/" taille="sm" blank libelle="BetaGouv" neutre />
      et la
      <Lien
        href="https://www.numerique.gouv.fr/dinum/"
        taille="sm"
        blank
        libelle="Direction interministérielle du numérique"
        neutre
      />.
    </p>
  </svelte:fragment>
</DsfrFooter>

<style lang="scss">
  :global(#pied) {
    display: block;
    min-height: 338px;

    :global(p) {
      margin: 0;
    }

    :global(p + p) {
      margin-top: 1rem;
    }
  }
</style>
