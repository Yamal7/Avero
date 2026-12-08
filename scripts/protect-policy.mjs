// Wspólna polityka plików chronionych (Claude PreToolUse i Cursor preToolUse).
// Decyzja jest czysta: hooki dopisują tylko istnienie pliku i stan origin/main.
import { shouldBlockMigration } from './migration-edit-policy.mjs';

export function protectDecision({ rel, exists = false, onMain = false }) {
  const path = String(rel ?? '').replace(/\\/g, '/').replace(/^\.\//, '');
  const base = path.split('/').pop() ?? '';

  if (base.startsWith('.env') && base !== '.env.example') {
    return { block: true, why: 'pliki .env zawierają sekrety. Nowe zmienne dopisz do .env.example.' };
  }
  if (/^deploy\/.*\.env$/.test(path)) {
    return { block: true, why: 'plik z sekretami wdrożenia.' };
  }
  if (path.startsWith('docs/design/') || path === 'docs/design' || path.startsWith('design/')) {
    return { block: true, why: 'to obszar czatu projektowego. Uwagi zapisz w docs/status/KRA-….md.' };
  }
  if (path === 'pnpm-lock.yaml') {
    return { block: true, why: 'lockfile zmienia tylko pnpm (pnpm add / pnpm install), po zgodzie właściciela na nową zależność.' };
  }
  if (path.startsWith('supabase/migrations/') && path.endsWith('.sql')) {
    if (shouldBlockMigration({ exists, onMain })) {
      return {
        block: true,
        why: onMain === 'unknown'
          ? 'nie widać origin/main. Zrób git fetch. Istniejącej migracji nie edytuj, dopóki nie da się sprawdzić, czy jest na main.'
          : 'migracja jest już na main — utwórz nowy plik RRRRMMDDNNNN_opis.sql. Migrację z własnej niescalonej gałęzi wolno poprawić w miejscu.',
      };
    }
  }
  return { block: false };
}
