Obowiązuje CLAUDE.md, AGENTS.md i docs/AGENCI.md. Pipeline bez zmian: sesja główna, potem subagent wykonawca, potem reviewer, potem odbior. Sesja główna jest agentem kodującym i sama modułu nie pisze.
Model wykonawcy w tym przebiegu: {{ wykonawca_model }}. Gdy to opus, wywołaj wykonawcę z parametrem model ustawionym na opus. To nadpisuje pole sonnet w .claude/agents/wykonawca.md. Odbior zostaje na haiku, reviewer na opus. Trzecia runda poprawek po reviewer też idzie na opus, nawet gdy na zdarzeniu nie było etykiety trudność:wysoka.
Otwórz pull request poleceniem gh pr create, do main, według .github/pull_request_template.md. Gdy zadanie jest w Linear, w opisie ma być Closes KRA-<nr>. W sekcji „## Agent” wpisz narzędzie Claude Code i model wykonawcy. Nie uruchamiaj gh pr merge, nie włączaj auto-merge i nie pushuj na main.
Gałąź tej sesji już jest. Zostaw ją. Nie zakładaj drugiej.
Gdy skończy się limit subskrypcji, przerwij i napisz w komentarzu wprost, że to limit użycia Claude.
