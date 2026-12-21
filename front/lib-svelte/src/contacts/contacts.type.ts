import type { CodeRegion } from './donneesContacts';
import { libellesRegionsContacts } from './libellesRegions';

export type {
  CodeRegion,
  ContactsRegionaux,
  ContactSectoriel,
  ContactNational,
  ContactsInitiaux,
} from './donneesContacts';

export const estCodeRegion = (codeRegion: string): codeRegion is CodeRegion => {
  return Object.hasOwn(libellesRegionsContacts, codeRegion);
};
