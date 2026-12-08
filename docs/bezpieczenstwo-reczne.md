# Bezpieczeństwo repozytorium — kroki ręczne

Tego pliku nie da się wykonać z pull requestu. Właściciel klika w ustawieniach. Widoczności repozytorium ten zestaw PR **nie zmienia**.

## Widoczność

Repozytorium `Yamal7/Avero` jest publiczne. Są w nim model RLS, plan produktu i migracje.

Settings → General → Danger zone → Change repository visibility → Private.

Zrób to tylko jeśli tak ma zostać. Po zmianie na prywatne sprawdź, czy Dependabot i skan sekretów są dostępne w planie (na darmowym planie prywatnym część skanów GitHuba jest wyłączona — wtedy zostaje workflow Gitleaks z tego repo).

## Skan sekretów GitHuba

Settings → Code security → Secret scanning → Enable. Potem Push protection → Enable.

Workflow `.github/workflows/secret-scan.yml` (Gitleaks) działa niezależnie od tego przełącznika i na publicznym, i na prywatnym repo.

## Dependabot

Plik `.github/dependabot.yml` otwiera PR-y z aktualizacjami npm i akcji GitHub raz w tygodniu.

Settings → Code security → Dependabot alerts oraz Dependabot security updates — włącz, jeśli mają być też alerty o dziurach, nie tylko bump wersji.

## Przypięcie akcji do SHA

Nowe workflow w tych PR-ach używają pełnego SHA, nie tagu `@v4`.

Przypięcie istniejących `ci.yml` i `linear-plan-sync.yml` jest w PR „Mniej szumu CI” (ten sam zestaw). Dependabot (ekosystem `github-actions`) będzie proponował aktualizacje tych SHA.
