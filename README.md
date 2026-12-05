# Poczta Gmail dla Obsidiana

Wtyczka Obsidiana (tylko komputer), która pokazuje Twoje skrzynki Gmail w programie: czytanie, szybkie sprzątanie do Kosza z cofnięciem, archiwizacja, układ według nadawców, kolejka maili do przejrzenia, odpowiadanie z załącznikami, pięć gotowych szablonów maili w siedmiu kolorach oraz pasek rozmowy z asystentem Claude.

Dowolna liczba kont Gmail. Nic nie jest wysyłane ani kasowane bez Twojej zgody (kasowanie tylko do Kosza).

## Instalacja

**Jednym kliknięciem, przez BRAT:** zainstaluj w Obsidianie wtyczkę *BRAT* (Ustawienia, Wtyczki społeczności, Przeglądaj, wyszukaj "BRAT"). W jej ustawieniach kliknij *Add beta plugin* i wklej `notprobonofoto/poczta-gmail-obsidian`. BRAT pobierze wtyczkę, a ona sama dociągnie pliki pomocnicze i szablony. Włącz ją w Wtyczkach społeczności, resztę (konto Google) opisuje [`_jak-zainstalowac.md`](_jak-zainstalowac.md) i instrukcja PDF z wydania.

**Przez Claude'a:** pobierz to repo (przycisk Code, Download ZIP), rozpakuj, otwórz terminal Claude'a w swoim vaulcie i napisz: *"Zainstaluj wtyczkę Poczta Gmail z tego folderu, instrukcja w pliku `_instaluj-przez-claude.md`"*.

**Ręcznie:** skopiuj `main.js`, `gmail.js`, `cli.js`, `szablon.js`, `styles.css`, `manifest.json` i folder `szablony-ogolne/` do `<twój vault>/.obsidian/plugins/poczta-gmail/`, włącz wtyczkę w Ustawieniach, Wtyczki społeczności. Pełny opis, razem z zakładaniem własnego projektu Google (ok. 10 minut), jest w [`_jak-zainstalowac.md`](_jak-zainstalowac.md).

Każdy użytkownik loguje się własnym projektem Google, więc Twoje dane zostają u Ciebie (tokeny leżą w `~/.claude/`, poza vaultem).

## Instrukcja obsługi (PDF)

Pełna instrukcja z opisem każdego przycisku: [`instrukcja-poczta-gmail.pdf`](instrukcja-poczta-gmail.pdf) (ta sama jest w załącznikach każdego wydania).

## Szablony maili

Style: klasyczny, nowoczesny, minimalistyczny, elegancki, kolorowy. Kolory: granat, niebieski, zieleń, bordo, złoty, grafit, fiolet. Wybierasz styl i kolor, wpisujesz swoje dane, opcjonalnie dodajesz logo i zdjęcie.

```
node .obsidian/plugins/poczta-gmail/cli.js szablon-podglad --wszystkie --kolor granat
```

Konfiguracja: wzór w [`przyklad/szablony-ogolne.json`](przyklad/szablony-ogolne.json).

## Wymagania

Obsidian 1.4.11 lub nowszy (desktop), Node.js w systemie (polecenia `cli.js`), opcjonalnie Claude Code dla paska rozmowy i streszczeń.

## Licencja

MIT, patrz [`LICENSE`](LICENSE).
