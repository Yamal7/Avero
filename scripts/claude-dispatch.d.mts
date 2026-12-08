export const HARD_LABEL: string;
export function labelsFromEvent(event?: {
  issue?: { labels?: Array<string | { name?: string }> };
  pull_request?: { labels?: Array<string | { name?: string }> };
  labels?: Array<string | { name?: string }>;
  label?: { name?: string };
}): string[];
export function wykonawcaModel(labels: readonly string[]): 'opus' | 'sonnet';
export function wykonawcaModelFromEvent(event?: Parameters<typeof labelsFromEvent>[0]): 'opus' | 'sonnet';
