import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const settings = JSON.parse(readFileSync(new URL('../.claude/settings.json', import.meta.url), 'utf8'));

const ALLOW = [
  'Bash(pnpm lint)',
  'Bash(pnpm lint *)',
  'Bash(pnpm typecheck)',
  'Bash(pnpm typecheck *)',
  'Bash(pnpm test)',
  'Bash(pnpm test *)',
  'Bash(pnpm vitest *)',
  'Bash(pnpm build)',
  'Bash(pnpm exec eslint *)',
  'Bash(pnpm db:lint)',
  'Bash(pnpm db:test)',
  'Bash(pnpm db:reset)',
  'Bash(pnpm verify)',
  'Bash(pnpm verify:fast)',
  'Bash(pnpm verify *)',
  'Bash(pnpm exec supabase start *)',
  'Bash(pnpm exec supabase status *)',
  'Bash(pnpm exec supabase stop *)',
  'Bash(git status *)',
  'Bash(git diff *)',
  'Bash(git log *)',
  'Bash(git fetch *)',
  'Bash(git pull *)',
  'Bash(git checkout *)',
  'Bash(git switch *)',
  'Bash(git add *)',
  'Bash(git commit *)',
  'Bash(git push -u origin kra-*)',
  'Bash(git push origin kra-*)',
  'Bash(gh pr create *)',
  'Bash(gh pr view *)',
  'Bash(gh pr checks *)',
  'Bash(gh pr list *)',
  'Bash(gh pr merge --auto --squash *)',
];

const ASK = ['Bash(pnpm add *)', 'Bash(pnpm remove *)'];

const DENY = [
  'Read(./.env)',
  'Read(./.env.local)',
  'Read(./.env.production)',
  'Read(./deploy/*.env)',
  'Bash(git push --force *)',
  'Bash(git push -f *)',
  'Bash(git reset --hard *)',
  'Bash(supabase db push *)',
  'Bash(supabase db reset --linked *)',
  'Bash(rm -rf *)',
  'Bash(git push origin main*)',
  'Bash(git push origin HEAD:main*)',
  'Bash(git push -u origin main*)',
  'Bash(gh pr merge --admin *)',
];

const HOOKS = {
  PreToolUse: [
    {
      matcher: 'Edit|Write|MultiEdit',
      hooks: [
        {
          type: 'command',
          command: 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/protect-files.mjs"',
          timeout: 10,
        },
      ],
    },
  ],
  PostToolUse: [
    {
      matcher: 'Edit|Write|MultiEdit',
      hooks: [
        {
          type: 'command',
          command: 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/after-edit.mjs"',
          timeout: 90,
        },
      ],
    },
  ],
  Stop: [
    {
      hooks: [
        {
          type: 'command',
          command: 'node "$CLAUDE_PROJECT_DIR/.claude/hooks/stop-check.mjs"',
          timeout: 600,
        },
      ],
    },
  ],
};

describe('.claude/settings.json', () => {
  it('wyłącza syncClaudeAiSkills', () => {
    expect(settings.syncClaudeAiSkills).toBe(false);
  });
  it('nie zmienia list allow / ask / deny', () => {
    expect(settings.permissions.allow).toEqual(ALLOW);
    expect(settings.permissions.ask).toEqual(ASK);
    expect(settings.permissions.deny).toEqual(DENY);
  });
  it('nie zmienia hooków PreToolUse / PostToolUse / Stop', () => {
    expect(settings.hooks).toEqual(HOOKS);
  });
});
