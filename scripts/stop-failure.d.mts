export const FAILURE_HEADING: string;

export function stopAction(input: { stopHookActive: boolean; problems: string[] }): 'allow' | 'block' | 'record';

export function statusTarget(input: { branch?: string; changed?: string[] }): string;

export function hasFailureRecord(text: string): boolean;

export function failureSection(problems: string[], now?: Date): string;

export function nextStatusText(prev: string, rel: string, problems: string[], now?: Date): string;
