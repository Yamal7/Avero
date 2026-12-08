@AGENTS.md

## Tylko Claude Code

Uprawnienia i hooki tej sesji zostają w `.claude/settings.json` (allow / ask / deny oraz PreToolUse, PostToolUse, Stop). Nie usuwaj ich — Cursor ma osobny odpowiednik w `.cursor/hooks.json`.

- Tryby: `/kontrola`, `/plany N`, `/paczka N` (`.claude/commands`). Sesja główna → subagent `wykonawca` → `reviewer` → `odbior`. Sesja główna to agent kodujący, nie rola Koordynator z `docs/AGENCI.md`.
- Modele: wykonawca i reviewer na Sonnecie; moduł trudny (RLS, F-gaz, architektura) na Opusie (`docs/PLAN.md` › „Modele”).
- Nie scalaj PR i nie włączaj auto-merge. Po `reviewer` uruchom `odbior`. Werdykt `AUTO_MERGE_OK` znaczy, że kryteria są spełnione i PR czeka na Managera Projektu; inny werdykt to tytuł `[do akceptacji]`. Obieg: `AGENTS.md`. Skład: `docs/AGENCI.md`.
