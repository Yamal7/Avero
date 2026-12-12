# KRA-80 M1 T4: syncClaudeAiSkills=false

## Zrobione

- `.claude/settings.json`: dodany klucz `"syncClaudeAiSkills": false` (po `$schema`, przed `permissions`). Listy allow/ask/deny i hooki bez zmian.
- `tests/claude-settings.test.ts`: sprawdza tylko obecność klucza w pliku (nie jego działanie) oraz że allow, ask, deny i hooki (PreToolUse/PostToolUse/Stop) są takie jak dotąd.

## Odstępstwo / pytanie do właściciela

Dokumentacja (https://code.claude.com/docs/en/settings, sekcja „Exceptions to managed settings precedence", oraz https://code.claude.com/docs/en/settings-reference#syncclaudeaiskills) podaje, że klucz ma zakres „User, local, or managed". Wartość `false` we wspólnym `.claude/settings.json` jest IGNOROWANA. Zmiana wymagana w zadaniu nie daje więc efektu.

Skuteczne miejsca: `.claude/settings.local.json` (lokalny, poza gitem), `~/.claude/settings.json`, managed settings albo `--settings`.

Pytanie: czy zostawić wpis we wspólnym pliku (dokumentacja intencji, chroniona testem), czy ustawić klucz w jednym ze skutecznych miejsc?
