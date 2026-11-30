export type HeureLocale = { heure: number; fuseauHoraire: string };

export const aujourdhuiÀ = ({ heure, fuseauHoraire }: HeureLocale, maintenant: Temporal.Instant) =>
  maintenant
    .toZonedDateTimeISO(fuseauHoraire)
    .with({ hour: heure, minute: 0, second: 0, millisecond: 0, microsecond: 0, nanosecond: 0 });
