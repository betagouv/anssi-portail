<script lang="ts">
  import PageEditoriale from '$lib/editorial/PageEditoriale.svelte';
  import Lien from '$msc/ui/Lien.svelte';
</script>

<PageEditoriale titre="À propos">
  <p>
    MesServicesCyber est la plateforme pour faciliter l'accès de tous aux services et ressources de l'ANSSI et de ses
    partenaires. Elle est conçue par
    <Lien href="https://lab.cyber.gouv.fr/" blank libelle="le laboratoire d'innovation de l'ANSSI" neutre></Lien>, en
    lien avec l'incubateur de services numériques
    <Lien blank href="https://beta.gouv.fr/startups/" libelle="“BetaGouv”" neutre></Lien> de la direction interministérielle
    du numérique (DINUM).
  </p>
  <p>
    MesServicesCyber est conçu comme un catalogue qui permet aux entités publiques et entreprises d’accéder directement
    à diverses ressources utiles pour renforcer leurs connaissances en cybersécurité et mieux protéger les systèmes
    d’information de leur structure.
  </p>
  <p>Cette solution est&nbsp;:</p>
  <ul>
    <li>
      développée par une équipe de développeurs et de designers UX/UI 
      <Lien href="http://cremedelacreme.io/" blank libelle="Crème de la crème" neutre></Lien>&#8239;;
    </li>
    <li>
      hébergée chez
      <Lien blank href="https://www.clever.cloud/fr/" libelle="Clever Cloud" neutre></Lien> prenant appui sur Cloud Temple
      qualifié SecNumCloud et certifié ISO 27001 ainsi que HDS&#8239;;
    </li>
    <li>
      sous licence
      <Lien blank href="https://github.com/betagouv/anssi-portail/blob/master/LICENSE" libelle="Apache-2.0" neutre
      ></Lien> .
    </li>
  </ul>
  <p>
    <Lien blank href="https://github.com/betagouv/anssi-portail" libelle="Le code est accessible en ligne." neutre
    ></Lien>
  </p>
  <p>
    Des mails peuvent être envoyés depuis l’adresse prenom.nom@public-lab.cyber.gouv.fr pour faire connaître les
    dispositifs publics gratuits du Lab d'innovation de l'ANSSI. Ces communications sont réalisées dans le respect de la
    réglementation applicable, notamment du RGPD.<br />
    Aussi, les URLs de redirection peuvent afficher le domaine "messervicescyber.public-lab.cyber.gouv.fr" lorsque vous passez
    votre souris dessus.
  </p>
  <p>
    Pour toute question ou suggestion concernant les fonctionnalités de MesServicesCyber ou sa sécurité, contactez
    l'équipe à
    <Lien
      blank
      href="mailto:contact@messervicescyber.beta.gouv.fr"
      libelle="contact@messervicescyber&ZeroWidthSpace;.beta&ZeroWidthSpace;.gouv&ZeroWidthSpace;.fr"
      neutre
    ></Lien>
  </p>
</PageEditoriale>
