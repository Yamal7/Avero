export function retryUntilZero(
  attempt: (tryNumber: number) => Promise<number>,
  options?: { times?: number; wait?: (tryNumber: number) => Promise<void> },
): Promise<number>;

export const SUPABASE_START: string[];
