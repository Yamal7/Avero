export function protectDecision(input: {
  rel: string;
  exists?: boolean;
  onMain?: boolean | 'unknown';
}): { block: boolean; why?: string };
