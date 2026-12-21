<script lang="ts">
  import Etape from '@lab-anssi/ui-kit/composants/marelle/Etape.svelte';
  import Marelle from '@lab-anssi/ui-kit/composants/marelle/Marelle.svelte';

  import Lien from '@ui/Lien.svelte';

  const etapesMarelle = [
    {
      titre: 'Savoir si votre entité est concernée',
      description:
        'Réalisez un test en ligne pour déterminer si votre entité est régulée par la directive NIS 2 et à quelle catégorie elle appartient.',
      lien: {
        href: '/simulateur-nis2',
        texte: 'Débuter le test',
      },
      illustration: {
        lien: `/assets/images/personne-reflechissant-devant-un-ecran.svg`,
        alt: '',
      },
    },
    {
      titre: "Enregistrer votre entité auprès de l'ANSSI",
      description: 'Accédez dès à présent au service de pré-enregistrement en ligne.',
      lien: {
        href: 'https://club.ssi.gouv.fr/#/nis2/introduction',
        texte: 'Se déclarer',
        target: '_blank',
      },
      illustration: {
        lien: `/assets/images/homme-remplissant-ecran-login.svg`,
        alt: '',
      },
    },
    {
      titre: 'Agir pour réduire les risques cyber',
      lien: {
        href: '/nis2#solutions',
        texte: "Découvrir les solutions pour m'aider",
        target: '_self',
      },
      illustration: {
        lien: `/assets/images/index-touchant-ecran-demandant-empreinte-digitale.svg`,
        alt: '',
      },
    },
  ];

  const retourEnHautDePage = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
</script>

<Marelle titre="NIS&nbsp;2&nbsp;: Comment se lancer&#8239;?" baliseTitre="h2">
  {#each etapesMarelle as etape, index (index)}
    <Etape {index}>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <img slot="etape-illustration" src={etape.illustration.lien} alt={etape.illustration.alt} />
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <h3 slot="etape-titre" class="fr-h4"><span class="sr-only">Étape {index + 1}&nbsp;: </span>{etape.titre}</h3>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <p slot="etape-description">
        {#if index === 2}
          Mettez en œuvre <Lien
            libelle="les exigences de sécurité"
            href="/nis2#exigences"
            surClic={retourEnHautDePage}
          /> issues de la directive pour réduire vos risques cyber et signalez à l’ANSSI vos incidents de sécurité.
        {:else}
          {etape.description}
        {/if}
      </p>
      <!-- svelte-ignore slot_attribute_deprecated (Le kit UI expose encore ce slot nommé.) -->
      <div slot="etape-lien">
        <Lien libelle={etape.lien.texte} href={etape.lien.href} blank={etape.lien.target === '_blank'} />
      </div>
    </Etape>
  {/each}
</Marelle>

<style>
  img {
    margin-inline: auto;
    display: block;
    max-width: 100%;
  }
</style>
