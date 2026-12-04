<script lang="ts">
  import PageEditoriale from '$lib/editorial/PageEditoriale.svelte';
  import Lien from '$lib/ui/Lien.svelte';
</script>

<PageEditoriale titre="Déclaration d'accessibilité">
  <p>
    Cette déclaration d’accessibilité a été créée le 5 mars 2025 grâce au
    <Lien
      href="https://betagouv.github.io/a11y-generateur-declaration/"
      libelle="Générateur de Déclaration d’Accessibilité de BetaGouv"
      neutre
      blank
    ></Lien>.
  </p>
  <p>
    MesServicesCyber s&#39;engage à rendre son service accessible, conformément à l&#39;article 47 de la loi n° 2005-102
    du 11 février 2005.
  </p>
  <p>
    Cette déclaration d&#39;accessibilité s&#39;applique à
    <Lien href="https://messervices.cyber.gouv.fr/" libelle="ce service" neutre></Lien>.
  </p>
  <h2>État de conformité</h2>
  <p>MesServicesCyber est non conforme avec le RGAA. Le site n&#39;a encore pas été audité.</p>
  <h2>Contenus non accessibles</h2>
  <h2>Voie de recours</h2>
  <p>
    Cette procédure est à utiliser dans le cas suivant&nbsp;: vous avez signalé au responsable du site internet un
    défaut d&#39;accessibilité qui vous empêche d&#39;accéder à un contenu ou à un des services du portail et vous
    n&#39;avez pas obtenu de réponse satisfaisante.
  </p>
  <p>Vous pouvez&nbsp;:</p>
  <ul>
    <li>
      Écrire un message au
      <Lien href="https://formulaire.defenseurdesdroits.fr/" blank libelle="Défenseur des droits" neutre></Lien>
    </li>
    <li>
      Contacter
      <Lien
        href="https://www.defenseurdesdroits.fr/saisir/delegues"
        blank
        libelle="le délégué du Défenseur des droits dans votre région"
        neutre
      ></Lien>
    </li>
    <li>
      Envoyer un courrier par la poste (gratuit, ne pas mettre de timbre)&nbsp;:<br />Défenseur des droits<br />Libre
      réponse 71120 75342 Paris CEDEX 07
    </li>
  </ul>
  <h2>Contact</h2>
  <ul>
    <li>
      Mail&nbsp;:
      <Lien href="mailto:contact@messervicescyber.beta.gouv.fr" libelle="contact@messervicescyber.beta.gouv.fr" neutre
      ></Lien>
    </li>
    <li>
      <Lien href="https://aide.messervices.cyber.gouv.fr/fr/?chat=ouvert" libelle="Chat en ligne" neutre></Lien>
    </li>
  </ul>
</PageEditoriale>
