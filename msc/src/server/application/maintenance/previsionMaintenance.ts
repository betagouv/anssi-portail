import { ConfigurationServeur } from '../../configurationServeur.js';

export const previsionMaintenance = (adaptateurEnvironnement: ConfigurationServeur['adaptateurEnvironnement']) => {
  const detailsPreparation = adaptateurEnvironnement.maintenance.detailsPreparation();
  return detailsPreparation
    ? {
        jour: detailsPreparation.split(' - ')[0],
        heure: detailsPreparation.split(' - ')[1],
      }
    : undefined;
};
