<script lang="ts">
  import Lien from '$msc/ui/Lien.svelte';

  import BlocDeCode from './BlocDeCode.svelte';

  type Props = {
    fichierPhp: string;
    lienDémo: string;
    lienProd: string;
    nomDuWebComponent: string;
    codeHead?: string;
  };
  const { fichierPhp, lienDémo, lienProd, nomDuWebComponent, codeHead }: Props = $props();
</script>

<h3 class="fr-h4">Installation</h3>

<h4 class="texte-article-lg">WordPress</h4>
<p>
  Télécharger le fichier <code>{fichierPhp}</code> en fonction de l'environnement cible&nbsp;:
</p>
<p><Lien href={lienDémo} libelle="Démo" /> | <Lien href={lienProd} libelle="Prod" /></p>
<p>
  Copier le fichier <code>{fichierPhp}</code> dans le répertoire
  <code>wp-content/themes/&lt;votre-thème&gt;/lab-anssi</code> de votre installation WordPress.
</p>
<p>
  Ouvrir le fichier <code>wp-content/themes/&lt;votre-thème&gt;/functions.php</code> et ajouter cette ligne à la fin&nbsp;:
</p>
<BlocDeCode code={`require_once( get_stylesheet_directory() . '/lab-anssi/${fichierPhp}' );`} />

<hr />
<h4 class="texte-article-lg">Intégration dans les pages HTML</h4>
{#if codeHead}
  <p>
    Dans la balise <code>&lt;head&gt;</code> de la page, ajouter les feuilles de style et scripts nécessaires&nbsp;:
  </p>
  <BlocDeCode code={codeHead} />
  <p>Dans le <code>&lt;body&gt;</code>, à l'endroit où afficher le composant&nbsp;:</p>
{/if}
<BlocDeCode code={`<${nomDuWebComponent}></${nomDuWebComponent}>`} />

<style lang="scss">
  hr {
    margin: 1.5rem 0;
    height: 1px;
    border: 0;
    background-color: var(--border-default-grey);
  }

  code {
    padding: 0.25rem;
    border-radius: 0.25rem;
    background-color: var(--brown-cafe-creme-975-75);
  }
</style>
