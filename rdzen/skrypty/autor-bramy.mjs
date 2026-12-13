// Autor bramy: ostatni wpis historii, który dodał etykietę.
// Werdykt nierozstrzygalny, gdy adapter nie ma identyfikatora aktora aplikacji.

function tekst(wartosc) {
  if (typeof wartosc !== 'string') return '';
  return wartosc.trim();
}

/** Czy wpis historii dodał etykietę — po nazwie albo po identyfikatorze. */
export function wpisDodajeEtykiete(wpis, etykieta) {
  const szukana = tekst(etykieta);
  if (!szukana || !wpis) return false;
  const dodane = Array.isArray(wpis.addedLabels) ? wpis.addedLabels : [];
  return dodane.some((pozycja) => tekst(pozycja?.name) === szukana || tekst(pozycja?.id) === szukana);
}

function ostatniWpis(historia, etykieta) {
  const wpisy = Array.isArray(historia) ? historia : [];
  let wybrany = null;
  for (const wpis of wpisy) {
    if (!wpisDodajeEtykiete(wpis, etykieta)) continue;
    if (!wybrany) {
      wybrany = wpis;
      continue;
    }
    const dataWybranego = tekst(wybrany.createdAt);
    const dataWpisu = tekst(wpis.createdAt);
    // Późniejsza data wygrywa. Przy remisie wygrywa późniejszy element tablicy.
    if (dataWpisu >= dataWybranego) wybrany = wpis;
  }
  return wybrany;
}

/**
 * @param {unknown} historia
 * @param {string} etykieta
 * @param {{ wlasciciel?: { linear_id?: string | null }, aktor_aplikacji?: { linear_id?: string | null } } | null | undefined} adapter
 * @returns {'wlasciciel' | 'inny' | 'nierozstrzygalny'}
 */
export function autorBramy(historia, etykieta, adapter) {
  const idAplikacji = tekst(adapter?.aktor_aplikacji?.linear_id);
  if (!idAplikacji) return 'nierozstrzygalny';

  const wpis = ostatniWpis(historia, etykieta);
  if (!wpis) return 'nierozstrzygalny';

  const idBota = tekst(wpis.botActor?.id);
  const idAktora = tekst(wpis.actor?.id);
  const idWlasciciela = tekst(adapter?.wlasciciel?.linear_id);

  if (idBota === idAplikacji || idAktora === idAplikacji) return 'inny';
  if (idBota) return 'inny';
  if (idAktora && idAktora === idWlasciciela) return 'wlasciciel';
  if (idAktora) return 'inny';
  return 'nierozstrzygalny';
}
