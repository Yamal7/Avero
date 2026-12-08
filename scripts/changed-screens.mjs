// Ścieżki z gita → trasy do zrzutu. Segmenty dynamiczne ([id]) pomijamy: bez danych i tak nie wstaną.
import { pathToFileURL } from 'node:url';

export function routesFromFiles(files) {
  const routes = new Set();
  for (const file of files) {
    const normalized = String(file).replace(/\\/g, '/');
    if (!normalized.startsWith('src/app/') || !normalized.endsWith('/page.tsx') && normalized !== 'src/app/page.tsx') continue;
    if (normalized.includes('[')) continue;
    const rest = normalized.slice('src/app/'.length).replace(/(^|\/)page\.tsx$/, '');
    const parts = rest.split('/').filter((part) => part && !(part.startsWith('(') && part.endsWith(')')));
    routes.add(parts.length ? `/${parts.join('/')}` : '/');
  }
  return [...routes];
}

export function wantsShots(files) {
  return files.some((file) => /^src\/(app|components)\//.test(file) || file.startsWith('e2e/') || file === 'docs/precision-ui.md');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = (process.env.UI_FILES || '').split('\n').filter(Boolean);
  if (!wantsShots(files)) process.exit(0);
  process.stdout.write([...new Set(['/ui-preview', ...routesFromFiles(files)])].join(','));
}
