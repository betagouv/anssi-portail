<script lang="ts">
  import CarteDonnees from '$msc/graphiques/CarteDonnees.svelte';
  import GraphiqueCirculaire from '$msc/graphiques/GraphiqueCirculaire.svelte';
  import { formateDate, formateNombre } from '$msc/observatoire/formatage';
  import type { DonnéesObservatoire, PointMensuel } from '$msc/passerelles/observatoire';

  import ChiffreCle from './ChiffreCle.svelte';
  import EtatDuChargement from './EtatDuChargement.svelte';
  import EvolutionMensuelle from './EvolutionMensuelle.svelte';
  import Onglet from './Onglet.svelte';
  import Rangee from './Rangee.svelte';

  interface Props {
    données: DonnéesObservatoire['projets'] | undefined;
    enErreur: boolean;
  }

  let { données, enErreur }: Props = $props();

  const dernièreValeur = (série: PointMensuel[]) => série.at(-1)?.valeur ?? 0;
</script>

<Onglet
  titre="Projets"
  introduction="La sécurisation et l’homologation des systèmes d’information dans le secteur public."
>
  {#if données}
    {@const { services, mesuresFaites, homologations } = données}
    <Rangee>
      <ChiffreCle
        niveauTitre={3}
        id="systemes-securises"
        titre="Systèmes d’information sécurisés"
        valeur={formateNombre(services.total)}
        infobulle="Nombre de systèmes d’information déclarés dans MonServiceSécurisé."
        source={services.source}
        date={services.date}
      />
      <EvolutionMensuelle
        niveauTitre={3}
        id="evolution-systemes-securises"
        série={services.cumulMensuel}
        libellé="SI sécurisés"
        infobulle="Évolution du nombre de systèmes d’information déclarés dans MonServiceSécurisé."
        source={services.source}
        date={services.date}
      />
    </Rangee>

    <Rangee pleineLargeur>
      <CarteDonnees
        niveauTitre={3}
        id="repartition-besoins-securite"
        titre="Répartition par besoins de sécurité des projets"
        infobulle="Répartition des systèmes selon leur sensibilité&nbsp;: «&nbsp;Élémentaires&nbsp;», «&nbsp;Modérés&nbsp;» ou «&nbsp;Importants&nbsp;». Plus le besoin est important, plus les mesures de sécurité demandées sont nombreuses."
        source={services.source}
        date={services.date ? formateDate(services.date) : undefined}
        tableau={{
          colonnes: ['Besoins de sécurité', 'SI sécurisés'],
          lignes: services.parNiveauSecurite.map((niveau) => [niveau.niveauSecurite, formateNombre(niveau.total)]),
        }}
      >
        <div class="graphique-circulaire">
          <GraphiqueCirculaire
            x={services.parNiveauSecurite.map((niveau) => niveau.niveauSecurite)}
            y={services.parNiveauSecurite.map((niveau) => niveau.total)}
            unite="SI sécurisés"
            plein
          />
        </div>
      </CarteDonnees>
    </Rangee>

    <Rangee>
      <ChiffreCle
        niveauTitre={3}
        id="faiblesses-corrigees"
        titre="Faiblesses corrigées"
        valeur={formateNombre(dernièreValeur(mesuresFaites.parMois))}
        infobulle="Nombre de mesures de sécurité mises en œuvre pour sécuriser les systèmes d’information."
        source={mesuresFaites.source}
        date={mesuresFaites.date}
      />
      <EvolutionMensuelle
        niveauTitre={3}
        id="evolution-faiblesses-corrigees"
        série={mesuresFaites.parMois}
        libellé="Mesures faites"
        infobulle="Évolution du nombre de mesures de sécurité mises en œuvre pour sécuriser les systèmes d’information."
        source={mesuresFaites.source}
        date={mesuresFaites.date}
      />
    </Rangee>

    <Rangee>
      <ChiffreCle
        niveauTitre={3}
        id="homologations-realisees"
        titre="Homologations réalisées"
        valeur={formateNombre(dernièreValeur(homologations.cumulMensuel))}
        infobulle="Nombre d’homologations de systèmes d’information réalisées avec MonServiceSécurisé."
        source={homologations.source}
        date={homologations.date}
      />
      <EvolutionMensuelle
        niveauTitre={3}
        id="evolution-homologations-realisees"
        série={homologations.cumulMensuel}
        libellé="Homologations"
        infobulle="Évolution du nombre d’homologations de systèmes d’information réalisées avec MonServiceSécurisé."
        source={homologations.source}
        date={homologations.date}
      />
    </Rangee>
  {:else}
    <EtatDuChargement {enErreur} />
  {/if}
</Onglet>

<style lang="scss">
  .graphique-circulaire {
    width: 100%;
    max-width: 540px;
    margin: 0 auto;
  }
</style>
