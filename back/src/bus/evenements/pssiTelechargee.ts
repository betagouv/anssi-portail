import { Parcours } from '@metier/parcours.js';

export class PssiTéléchargée {
  readonly email: string;
  readonly parcours?: Parcours;

  constructor({ email, parcours }: { email: string; parcours?: Parcours }) {
    this.email = email;
    this.parcours = parcours;
  }
}
