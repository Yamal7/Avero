@AGENTS.md

## Tylko Claude Code

Uprawnienia i hooki tej sesji zostają w `.claude/settings.json` (allow / ask / deny oraz PreToolUse, PostToolUse, Stop). Nie usuwaj ich — Cursor ma osobny odpowiednik w `.cursor/hooks.json`.

- Tryby: `/kontrola`, `/plany N`, `/paczka N` (`.claude/commands`). Koordynator → subagent `wykonawca` → `reviewer` → `odbior`.
- Modele: wykonawca i reviewer na Sonnecie; moduł trudny (RLS, F-gaz, architektura) na Opusie (`docs/PLAN.md` › „Modele”).
- Przed auto-merge uruchom `odbior`. Werdykt inny niż `AUTO_MERGE_OK` oznacza tytuł `[do akceptacji]` i brak `--auto`.
