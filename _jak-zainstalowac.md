---
typ: instrukcja
tytul: Wtyczka Poczta Gmail - jak zainstalować i skonfigurować
wersja: '1.1'
data: 2026-12-05
zmiana: pierwsza wersja paczki dla innych osób, konfiguracja własnego projektu Google, szablony maili w pliku szablony.json
---

# Poczta Gmail dla Obsidiana - instalacja

Wtyczka pokazuje Twoje skrzynki Gmail w Obsidianie: czytanie, sprzątanie do Kosza z cofnięciem, archiwizacja, układ według nadawców, kolejka maili do przejrzenia, odpowiadanie (też z załącznikami), szablony maili z logo oraz pasek rozmowy z Claude'em ("pokaż mi maile od ...", "odpisz, że ...").

Działa tylko na komputerze (Obsidian desktop). Można podłączyć dowolną liczbę kont Gmail.

## Szybka droga: przez Claude'a

Otwórz terminal z Claude'em w swoim vaulcie i napisz: **"Zainstaluj wtyczkę Poczta Gmail z tego folderu"**, wskazując plik `_instaluj-przez-claude.md` z tej paczki. Claude skopiuje pliki, włączy wtyczkę i poprowadzi Cię przez Google krok po kroku. Logowanie do Google i wpisanie Client ID zawsze robisz Ty, Claude nie dostaje haseł.

## Ręcznie

### 1. Pliki wtyczki

1. W swoim vaulcie utwórz folder `.obsidian/plugins/poczta-gmail/`.
2. Skopiuj do niego: `main.js`, `gmail.js`, `cli.js`, `szablon.js`, `styles.css`, `manifest.json` oraz cały folder `szablony-ogolne/`.
3. W Obsidianie: Ustawienia, Wtyczki społeczności, wyłącz tryb ograniczony, odśwież listę i włącz **Poczta Gmail**.

### 2. Własny projekt w Google (raz, ok. 10 minut)

Każda osoba używa własnego projektu Google, dzięki temu dane i limity są tylko Twoje.

1. Wejdź na `console.cloud.google.com`, zaloguj się kontem Google i utwórz projekt (np. "Poczta Obsidian").
2. **Interfejsy API i usługi**, Biblioteka: włącz **Gmail API**.
3. **Platforma uwierzytelniania Google**: Rozpocznij. Nazwa aplikacji dowolna, adres kontaktowy Twój, odbiorcy **Zewnętrzni**.
4. **Klienci**: Utwórz klienta, typ **Aplikacja komputerowa**. Skopiuj **Client ID** i **Client Secret**.
5. **Odbiorcy**: w trybie "Testowanie" dodaj swoje konta Gmail jako użytkowników testowych.

### 3. Żeby logowanie nie wygasało co 7 dni

W trybie "Testowanie" Google unieważnia logowanie co 7 dni. Żeby tego uniknąć, przestaw aplikację na produkcję (zostaje "niezweryfikowana", co dla użytku własnego jest w porządku, limit to 100 osób):

1. **Elementy marki**: wpisz stronę główną aplikacji i link do polityki prywatności, obie na domenie, którą masz (nawet zwykła strona wizytówka), oraz tę domenę w **Autoryzowane domeny**. Zapisz.
2. **Odbiorcy**: kliknij **Opublikuj aplikację** i potwierdź.

Bez własnej domeny też da się używać wtyczki, tylko trzeba co tydzień kliknąć "Zaloguj ponownie".

### 4. Podłączenie kont w wtyczce

1. Ustawienia, Poczta Gmail: wpisz **Client ID** i **Client Secret**, swoje imię i nazwisko.
2. Dodaj konto: nadaj etykietę (np. "Prywatne"), wpisz adres Gmail, kliknij **Zaloguj**.
3. W przeglądarce wybierz konto. Google pokaże "Google nie zweryfikowało tej aplikacji": kliknij **Zaawansowane**, potem **Przejdź do ...** i zaznacz wszystkie zgody (odczyt i zmiany poczty, wysyłanie, filtry).
4. Powtórz dla kolejnych kont.

Gotowe: w pasku bocznym pojawi się ikona poczty, a w prawym panelu lista maili.

## Czego potrzebuje

| Funkcja | Wymaga |
|---|---|
| czytanie, sprzątanie, odpowiadanie, załączniki | tylko wtyczka i konto Google |
| streszczenia maili, pasek rozmowy, odpowiedzi układane przez Claude'a | zainstalowany **Claude Code** (polecenie `claude` w terminalu) |
| polecenie `node cli.js ...` dla Claude'a | **Node.js** w systemie |

## Szablony maili z logo (opcjonalnie)

### Najprościej: gotowy styl i kolor (bez pisania HTML)

Wtyczka ma pięć gotowych stylów (klasyczny, nowoczesny, minimalistyczny, elegancki, kolorowy) i siedem kolorów (granat, niebieski, zieleń, bordo, złoty, grafit, fiolet). Wybierasz, wpisujesz swoje dane, opcjonalnie dodajesz logo i zdjęcie - gotowe.

1. Obejrzyj style: `node .obsidian/plugins/poczta-gmail/cli.js szablon-podglad --wszystkie --kolor granat` (otworzy się strona z wszystkimi pięcioma; pojedynczy: `--styl nowoczesny --kolor bordo`).
2. Skopiuj `przyklad/szablony-ogolne.json` do folderu wtyczki jako `szablony.json` (albo dopisz jego wpis do istniejącego) i ustaw: `styl`, `kolor`, dane w `profil` (imię, stanowisko, firma, telefon, e-mail, www), opcjonalnie `logo` i `foto` (ścieżka względem głównego folderu vaulta albo bezwzględna) oraz `konto`. Pole bez wartości po prostu znika z maila.
3. Claude układa maile poleceniem `szablon` (domyślnie szkic w Robocze, nic nie wyjdzie bez Twojego "tak"). Zmiana stylu albo koloru to zmiana jednego słowa w `szablony.json`.

### Własny szablon HTML (dla zaawansowanych)

Wzór jest w folderze `przyklad/`. Skopiuj `przyklad/szablony.json` obok `szablon.js` (do folderu wtyczki), a `przyklad/szablon-przyklad/` do dowolnego folderu w vaulcie. W `szablony.json` ustaw ścieżkę `katalog` (względem głównego folderu vaulta), swoje obrazki i podpis. W `szablon.html` zmień dane podpisu i wstaw swoje logo oraz zdjęcie do `zasoby/`. Potem Claude układa maile poleceniem `szablon` (domyślnie jako szkic, nic się nie wysyła bez Twojego "tak"). Każda marka może mieć własny szablon.

## Prywatność

- Hasła Google nie są nigdzie zapisywane. Tokeny logowania leżą w pliku `poczta-gmail.json` w folderze `.claude` w Twoim katalogu użytkownika, **poza vaultem** (nie trafią na GitHuba ani na Dysk).
- Treść maili wychodzi z komputera tylko do Google i, gdy używasz streszczeń albo paska rozmowy, do Claude'a. Streszczenia możesz wyłączyć w ustawieniach.
- Usuwanie zawsze idzie do Kosza Gmaila (30 dni na cofnięcie).

## Dwa pliki, których nie kopiuj od kogoś

`poczta-gmail.json` i `data.json` zawierają dane i tokeny konkretnej osoby. Odbiorca zawsze tworzy własne przez logowanie.
