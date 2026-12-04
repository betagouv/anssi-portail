import type { Component } from 'svelte';

import AdsPublic from './contenus/ads-public.svelte';
import Ads from './contenus/ads.svelte';
import ConseilTechniquePublic from './contenus/conseil-technique-public.svelte';
import ConseilTechnique from './contenus/conseil-technique.svelte';
import CyberEnjeuxProPublic from './contenus/cyber-enjeux-pro-public.svelte';
import CyberEnjeuxPro from './contenus/cyber-enjeux-pro.svelte';
import CyberEnjeuxPublic from './contenus/cyber-enjeux-public.svelte';
import CyberEnjeux from './contenus/cyber-enjeux.svelte';
import DemainspecialistecyberPublic from './contenus/demainspecialistecyber-public.svelte';
import Demainspecialistecyber from './contenus/demainspecialistecyber.svelte';
import MonAideCyberAidantsPublic from './contenus/mon-aide-cyber-aidants-public.svelte';
import MonAideCyberAidants from './contenus/mon-aide-cyber-aidants.svelte';
import MonAideCyberPublic from './contenus/mon-aide-cyber-public.svelte';
import MonAideCyber from './contenus/mon-aide-cyber.svelte';
import MonServiceSecurisePublic from './contenus/mon-service-securise-public.svelte';
import MonServiceSecurise from './contenus/mon-service-securise.svelte';
import MoocEbiosRmPublic from './contenus/mooc-ebios-rm-public.svelte';
import MoocEbiosRm from './contenus/mooc-ebios-rm.svelte';
import ReflexesCyberPublic from './contenus/reflexes-cyber-public.svelte';
import ReflexesCyber from './contenus/reflexes-cyber.svelte';
import SecnumAcademiePublic from './contenus/secnum-academie-public.svelte';
import SecnumAcademie from './contenus/secnum-academie.svelte';
import SilenePublic from './contenus/silene-public.svelte';
import Silene from './contenus/silene.svelte';

export const contenus: Record<string, Component | undefined> = {
  'ads-public': AdsPublic,
  ads: Ads,
  'conseil-technique-public': ConseilTechniquePublic,
  'conseil-technique': ConseilTechnique,
  'cyber-enjeux-pro-public': CyberEnjeuxProPublic,
  'cyber-enjeux-pro': CyberEnjeuxPro,
  'cyber-enjeux-public': CyberEnjeuxPublic,
  'cyber-enjeux': CyberEnjeux,
  'demainspecialistecyber-public': DemainspecialistecyberPublic,
  demainspecialistecyber: Demainspecialistecyber,
  'mon-aide-cyber-aidants-public': MonAideCyberAidantsPublic,
  'mon-aide-cyber-aidants': MonAideCyberAidants,
  'mon-aide-cyber-public': MonAideCyberPublic,
  'mon-aide-cyber': MonAideCyber,
  'mon-service-securise-public': MonServiceSecurisePublic,
  'mon-service-securise': MonServiceSecurise,
  'mooc-ebios-rm-public': MoocEbiosRmPublic,
  'mooc-ebios-rm': MoocEbiosRm,
  'reflexes-cyber-public': ReflexesCyberPublic,
  'reflexes-cyber': ReflexesCyber,
  'secnum-academie-public': SecnumAcademiePublic,
  'secnum-academie': SecnumAcademie,
  'silene-public': SilenePublic,
  silene: Silene,
};
