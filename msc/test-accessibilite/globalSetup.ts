import { reinitialiseRapport } from '@lab-anssi/lib/accessibilite';

import { configurationAccessibilite } from './configurationAccessibilite.js';

export default () => reinitialiseRapport(configurationAccessibilite);
