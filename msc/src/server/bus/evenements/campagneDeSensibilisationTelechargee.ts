import { Parcours } from '@metier/parcours.js';

export class CampagneDeSensibilisationTéléchargée {
  readonly avecLogo: boolean;
  readonly email: string;
  readonly parcours?: Parcours;

  constructor({ avecLogo, email, parcours }: { avecLogo: boolean; email: string; parcours?: Parcours }) {
    this.avecLogo = avecLogo;
    this.email = email;
    this.parcours = parcours;
  }
}
