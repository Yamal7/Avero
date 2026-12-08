export function summarize(
  prs: Array<{ createdAt?: string; headRefName?: string; body?: string; additions?: number }>,
  options?: { now?: Date },
): string;
