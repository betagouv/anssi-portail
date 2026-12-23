<script lang="ts">
  import axios from 'axios';
  import { onMount } from 'svelte';

  import { Seo } from '@plateforme/seo';
  import Alerte from '@ui/Alerte.svelte';
  import Bouton from '@ui/Bouton.svelte';
  import CaseACocher from '@ui/CaseACocher.svelte';
  import ChampTexte from '@ui/ChampTexte.svelte';
  import { fabriqueFilAriane } from '@ui/filAriane';
  import FilAriane from '@ui/FilAriane.svelte';
  import Formulaire from '@ui/Formulaire.svelte';
  import Icone from '@ui/Icone.svelte';
  import Lien from '@ui/Lien.svelte';

  let mail = $state('');
  let infolettreAcceptee = $state(false);
  let erreurValidation = $state(false);
  let formulaireEnvoye = $state(false);
  let erreur: string | null = $state(null);

  const soumetsFormulaire = async () => {
    if (!infolettreAcceptee || !mail) {
      erreurValidation = true;
      return;
    }
    try {
      await axios.post('/api/abonnement-infolettre', { email: mail });
      formulaireEnvoye = true;
    } catch {
      erreur = 'Une erreur s’est produite. Vérifiez votre adresse email.';
    }
  };

  let adresseRetourNettoyee: string = $state('#');
  onMount(() => {
    const adresseRetour = new URLSearchParams(window.location.search).get('adresseRetour');
    if (adresseRetour) {
      const adresseParsee = URL.parse(adresseRetour) || URL.parse(adresseRetour, window.location.origin);
      adresseRetourNettoyee = adresseParsee ? adresseParsee.pathname + adresseParsee.search + adresseParsee.hash : '#';
    }
  });
</script>

<Seo donnéesStructurées={() => ({ type: 'WebPage', filAriane: { feuille: "Abonnement à l'infolettre" } })} />

<div class="dsfr-container">
  <FilAriane segments={fabriqueFilAriane({ feuille: 'Newsletter MesServicesCyber' })} />

  <Formulaire>
    <div class="formulaire">
      <hgroup>
        <h1 class="fr-h2">
          <Icone nom="mail-line" taille="lg" />Abonnement à la newsletter
        </h1>
        <p class="texte-standard-md">
          Directive NIS 2, guides de l’ANSSI&nbsp;: recevez gratuitement toute l’actualité de MesServicesCyber.
        </p>
      </hgroup>

      {#if formulaireEnvoye}
        <div class="confirmation">
          <Alerte baliseTitre="h2" type="information" taille="sm" titre="Une dernière étape">
            Un e-mail de confirmation vous a été envoyé. Consultez votre boîte de réception pour confirmer votre
            abonnement à la newsletter.
          </Alerte>
          <img src="/assets/images/dragon-coeur-entier.svg" width="340" height="255" alt="" />
          <div class="lien">
            <Lien
              apparence="bouton"
              type="secondaire"
              libelle="Revenir à l’étape précédente"
              href={adresseRetourNettoyee}
              icone="arrow-go-back-line"
            />
          </div>
        </div>
      {:else}
        <ChampTexte
          id="email-infolettre"
          nom="email"
          libelle="Adresse email"
          messageErreur="Cette information est obligatoire."
          sousTitre="Exemple&nbsp;: nom@exemple.fr"
          bind:valeur={mail}
          statut={mail || !erreurValidation ? 'default' : 'error'}
          requis
        />
        <CaseACocher bind:coché={infolettreAcceptee} id="acceptation-infolettre" nom="acceptation-infolettre" requis>
          <span>J'accepte de recevoir la newsletter de MesServicesCyber.</span>
          {#snippet astuce()}
            <span>
              La politique de confidentialité est disponible <Lien href="/confidentialite" libelle="ici" neutre />.
            </span>
          {/snippet}
        </CaseACocher>
        <Bouton libelle="S'abonner à la newsletter" surClic={soumetsFormulaire} />
        {#if erreur}
          <Alerte
            baliseTitre="h2"
            type="erreur"
            taille="sm"
            titre="Erreur lors de la demande d’abonnement"
            estRejetable
          >
            {erreur}
          </Alerte>
        {/if}
      {/if}
    </div>
  </Formulaire>
</div>

<style lang="scss">
  @use '../../../assets/styles/responsive' as *;
  @use '../../../assets/styles/grille' as *;

  .lien {
    align-self: center;
  }

  .dsfr-container {
    padding-block: 1rem 3rem;
  }

  .formulaire {
    background-color: var(--background-alt-blue-france);
    display: flex;
    flex-direction: column;
    gap: 3rem;
    margin-top: 1.5rem;
    padding: 3.5rem 1rem;

    @include a-partir-de(lg) {
      max-width: taille-pour-colonnes(8);
      margin-left: auto;
      margin-right: auto;
    }

    .texte-standard-md {
      margin-bottom: 0;
    }
  }

  h1 {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-bottom: 1.5rem;

    @include a-partir-de(md) {
      flex-direction: row;
    }
  }

  .confirmation {
    display: flex;
    flex-direction: column;
    gap: 2rem;

    img {
      max-width: min(340px, 100%);
      align-self: center;
    }
  }
</style>
