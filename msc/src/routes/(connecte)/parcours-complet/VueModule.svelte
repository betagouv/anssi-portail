<script lang="ts">
  import { DsfrCard } from '@lab-anssi/ui-kit';

  import type { ModuleDuParcours } from '$lib/parcours-securisation/mesures/mesure';
  import Progression from '$lib/parcours-securisation/Progression.svelte';
  import Badge from '$lib/ui/Badge.svelte';
  import Lien from '$lib/ui/Lien.svelte';

  const { modules }: { modules: ModuleDuParcours[] } = $props();
  const estTerminé = (module: ModuleDuParcours): boolean =>
    module.nombreMesuresPrisesEnCompte === module.nombreMesuresTotal;

  const estEnCours = (module: ModuleDuParcours): boolean =>
    module.nombreMesuresPrisesEnCompte !== module.nombreMesuresTotal && module.nombreMesuresPrisesEnCompte > 0;
  const typeLienCarte = (module: ModuleDuParcours) => {
    if (estTerminé(module)) return 'tertiaire';
    if (estEnCours(module)) return 'secondaire';
    return 'primaire';
  };

  const moduleCyberdépartNonCommencé = (module: ModuleDuParcours): boolean =>
    module.nombreMesuresPrisesEnCompte === 0 && module.id === 1;

  const libelléLienCarte = (module: ModuleDuParcours) => {
    if (moduleCyberdépartNonCommencé(module)) return 'Prendre mon Cyberdépart';
    if (estEnCours(module)) return 'Continuer ma progression';
    return 'Accéder aux mesures';
  };
</script>

<div class="grille">
  {#each modules as module, index (module.id)}
    <div class="carte" class:mise-en-avant={index === 0}>
      <p class="texte-standard-md">Notre sélection pour vous lancer</p>
      <DsfrCard
        description={module.description}
        enlarge={false}
        hasButtons
        hasDescription
        hasHeaderBadge={estTerminé(module)}
        noLink
        src={`/assets/images/parcours-securisation/module-${module.id}.svg`}
        title={module.nom}
        markup="h2"
        hasDetailEnd
      >
        <div class="badge-termine" slot="headerbadges">
          <Badge accent="green-emeraude" icone="checkbox-circle-fill" libellé="Terminé" taille="md"></Badge>
        </div>
        <div class="progression" slot="contentend">
          <Progression
            actuel={module.nombreMesuresPrisesEnCompte}
            max={module.nombreMesuresTotal}
            cible={module.cibleBadge}
            mode="compact"
            libelle="Mesures prises en compte"
          />
        </div>

        <div slot="buttonsgroup" class="actions-carte">
          <Lien
            apparence="bouton"
            href={`/modules/${module.id}`}
            type={typeLienCarte(module)}
            libelle={libelléLienCarte(module)}
            etire={true}
          />
        </div>
      </DsfrCard>
    </div>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/responsive' as *;

  .badge-termine {
    position: absolute;
    inset: 0 auto auto 0;
    padding: 0.75rem;
  }

  .progression {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    flex: 1;
  }

  .carte {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    :global(.fr-card) {
      flex: 1;
    }
    p {
      display: none;
    }
    &:nth-child(2) {
      @include a-partir-de(md) {
        padding-top: 3rem;
      }
    }
    &:nth-child(3) {
      @include a-partir-de(lg) {
        padding-top: 3rem;
      }
    }
    &.mise-en-avant {
      position: relative;
      padding-top: 0.75rem;
      margin-bottom: 1rem;
      p {
        display: block;
        text-align: center;
        margin-bottom: 0;
        font-weight: bold;
        z-index: 1;
      }

      @include a-partir-de(md) {
        margin-bottom: 0;
      }
      &:before {
        content: '';
        background-color: var(--yellow-moutarde-925-125);
        position: absolute;
        top: 0rem;
        bottom: -1rem;
        right: -1rem;
        left: -1rem;
        @include a-partir-de(md) {
          bottom: -0.75rem;
          right: -0.75rem;
          left: -0.75rem;
        }
      }
    }

    .actions-carte {
      display: flex;
      flex-direction: column;
    }
  }

  .grille {
    display: grid;
    --colonnes: 1;
    grid-template-columns: repeat(var(--colonnes), 1fr);
    gap: 1rem;
    padding-bottom: 1rem;
    @include a-partir-de(md) {
      gap: 1.5rem;
      --colonnes: 2;
      padding-bottom: 3rem;
    }
    @include a-partir-de(lg) {
      --colonnes: 3;
      padding-bottom: 4.5rem;
    }
  }

  .texte-standard-md {
    color: var(--text-title-grey);
  }
</style>
