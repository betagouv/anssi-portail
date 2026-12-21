export interface ChargeurDeProps {
  charge(routeDemandée: string): Promise<Record<string, unknown> | undefined>;
}
