<script lang="ts">
  import Alerte from '$msc/ui/Alerte.svelte';
  import Bouton from '$msc/ui/Bouton.svelte';
  import CaseACocher from '$msc/ui/CaseACocher.svelte';
  import FilAriane from '$msc/ui/FilAriane.svelte';
  import Formulaire from '$msc/ui/Formulaire.svelte';
  import Lien from '$msc/ui/Lien.svelte';
  import { onMount } from 'svelte';

  import axios from '@anssi-portail/axios';

  let adresseRetourNettoyee = $state('#');
  onMount(() => {
    const adresseRetour = new URLSearchParams(window.location.search).get('adresseRetour');

    if (adresseRetour) {
      const adresseParsee = URL.parse(adresseRetour) || URL.parse(adresseRetour, window.location.origin);

      adresseRetourNettoyee = adresseParsee ? adresseParsee.pathname + adresseParsee.search + adresseParsee.hash : '#';
    }
  });

  let mail: string | null = $state(null);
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
</script>

<div id="abonnement-infolettre">
  <dsfr-container>
    <FilAriane propriétésFilAriane={{ feuille: 'Newsletter MesServicesCyber' }} />

    <Formulaire>
      <div class="formulaire">
        <hgroup>
          <h1 class="fr-h2">
            <lab-anssi-icone nom="mail-line" taille="lg"></lab-anssi-icone>Abonnement à la newsletter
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
            <img src="/assets/images/dragon-coeur-entier.svg" width="340" height="255" alt="Le dragon vous remercie" />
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
          <dsfr-input
            id="email-infolettre"
            label="Adresse email"
            errorMessage="Cette information est obligatoire."
            hint="Exemple&nbsp;: nom@exemple.fr"
            value={mail}
            onvaluechanged={(e: CustomEvent) => (mail = e.detail)}
            status={mail || !erreurValidation ? 'default' : 'error'}
            required
          ></dsfr-input>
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
  </dsfr-container>
</div>

<style lang="scss">
  @use '../../../../front/assets/styles/responsive' as *;
  @use '../../../../front/assets/styles/grille' as *;

  .lien {
    align-self: center;
  }

  dsfr-container {
    padding: 1rem 0 3rem;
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
