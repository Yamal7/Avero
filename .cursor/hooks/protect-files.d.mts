export function filePathFromInput(input: {
  tool_name?: string;
  tool_input?: { path?: string; file_path?: string; filePath?: string; target_file?: string } | string;
  toolInput?: { path?: string; file_path?: string };
  file_path?: string;
}): string;

export function permissionFor(
  rel: string,
  decision: { block: boolean; why?: string },
): { permission: 'allow' | 'deny'; user_message?: string; agent_message?: string };

export function permissionForMissingPath(): { permission: 'deny'; user_message: string; agent_message: string };
