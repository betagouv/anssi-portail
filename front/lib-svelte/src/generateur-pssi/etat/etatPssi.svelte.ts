import { nombreÉtapes } from '../referentiels/etapes';
import { créeDonnéesInitiales, créeIdentifiant } from './donneesInitiales';
import type {
  DocumentAssocié,
  DonnéesPssi,
  ÉlémentCochable,
  NuméroÉtape,
  PolitiquePersonnalisée,
  Rôle,
} from './etatPssi.types';

const texteNettoyé = (texte: string) => texte.trim();

export class EtatPssi {
  données: DonnéesPssi = $state(créeDonnéesInitiales());
  étape: NuméroÉtape = $state(1);

  get estPremièreÉtape() {
    return this.étape === 1;
  }

  get estDernièreÉtape() {
    return this.étape === nombreÉtapes;
  }

  restaure(brouillon: { données: DonnéesPssi; étape: NuméroÉtape }) {
    this.données = brouillon.données;
    this.étape = brouillon.étape;
  }

  réinitialise() {
    this.données = créeDonnéesInitiales();
    this.étape = 1;
  }

  vaÀLÉtape(étape: number) {
    this.étape = Math.min(nombreÉtapes, Math.max(1, étape)) as NuméroÉtape;
  }

  étapeSuivante() {
    this.vaÀLÉtape(this.étape + 1);
  }

  étapePrécédente() {
    this.vaÀLÉtape(this.étape - 1);
  }

  ajouteRôle(): number {
    this.données.gouvernance.rôles.push({
      id: créeIdentifiant(),
      intitulé: '',
      titulaire: '',
      nature: 'interne',
      responsabilités: '',
    } satisfies Rôle);
    return this.données.gouvernance.rôles.length - 1;
  }

  retireRôle(index: number) {
    this.données.gouvernance.rôles.splice(index, 1);
  }

  /** Ajoute un élément personnalisé, coché, à une liste. Ignore un texte vide. */
  static ajouteÉlément(liste: ÉlémentCochable[], texte: string): boolean {
    const texteAjouté = texteNettoyé(texte);
    if (!texteAjouté) return false;
    liste.push({ texte: texteAjouté, coché: true, personnalisé: true });
    return true;
  }

  static retireÉlément(liste: ÉlémentCochable[], index: number) {
    if (liste[index]?.personnalisé) liste.splice(index, 1);
  }

  ajoutePolitiquePersonnalisée(intitulé: string): number | undefined {
    const intituléAjouté = texteNettoyé(intitulé);
    if (!intituléAjouté) return undefined;
    this.données.objectifs.politiquesPersonnalisées.push({
      id: créeIdentifiant(),
      intitulé: intituléAjouté,
      règles: '',
    } satisfies PolitiquePersonnalisée);
    return this.données.objectifs.politiquesPersonnalisées.length - 1;
  }

  retirePolitiquePersonnalisée(index: number) {
    this.données.objectifs.politiquesPersonnalisées.splice(index, 1);
  }

  ajouteDocument(intitulé: string): number | undefined {
    const intituléAjouté = texteNettoyé(intitulé);
    if (!intituléAjouté) return undefined;
    this.données.exigences.documents.push({
      id: créeIdentifiant(),
      intitulé: intituléAjouté,
      statut: 'a-rediger',
      référence: '',
      lien: '',
    } satisfies DocumentAssocié);
    return this.données.exigences.documents.length - 1;
  }

  retireDocument(index: number) {
    this.données.exigences.documents.splice(index, 1);
  }
}
