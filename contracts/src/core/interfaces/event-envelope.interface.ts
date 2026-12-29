export interface EventEnvelope {
  id: string;
  event: string;
  version?: number;
  data: object;
}
