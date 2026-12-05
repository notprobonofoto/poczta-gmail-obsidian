---
typ: instrukcja
tytul: Instalacja wtyczki Poczta Gmail przez Claude'a
wersja: '1.0'
data: 2026-12-05
zmiana: pierwsza wersja, instrukcja dla Claude'a odbiorcy
---

# Instalacja wtyczki Poczta Gmail (instrukcja dla Claude'a)

Użytkownik poprosił Cię o zainstalowanie wtyczki Obsidiana "Poczta Gmail" z tej paczki. Pliki paczki leżą obok tego dokumentu (`main.js`, `gmail.js`, `cli.js`, `szablon.js`, `styles.css`, `manifest.json`, `szablony-ogolne/`, `przyklad/`, `_jak-zainstalowac.md`).

## Zasady

- **Nigdy nie proś o hasło do Google i nie loguj się za użytkownika.** Logowanie (OAuth w przeglądarce) robi on sam. Client ID i Client Secret wpisuje on w ustawieniach wtyczki albo Ci je podaje, a Ty zapisujesz je tylko w `~/.claude/poczta-gmail.json`.
- Nie kopiuj tokenów ani plików konfiguracji między osobami.
- Każdy użytkownik ma własny projekt Google (krok 3).
- Odpowiadaj po polsku, krótko, jeden krok naraz.

## Kroki

1. **Ustal vault.** Zapytaj, w którym vaulcie Obsidiana ma działać wtyczka (domyślnie bieżący katalog). Sprawdź, czy istnieje `<vault>/.obsidian`.
2. **Skopiuj pliki** do `<vault>/.obsidian/plugins/poczta-gmail/`: `main.js`, `gmail.js`, `cli.js`, `szablon.js`, `styles.css`, `manifest.json` oraz cały folder `szablony-ogolne/` (style, ikony, kolory). Nie kopiuj `data.json` ani `poczta-gmail.json`.
3. **Włącz wtyczkę.** W `<vault>/.obsidian/community-plugins.json` dopisz `"poczta-gmail"` (zachowaj istniejące wpisy). Poproś użytkownika o przeładowanie Obsidiana (Ctrl+P, "Przeładuj aplikację bez zapisywania"). Gdy tryb ograniczony jest włączony, niech wyłączy go w Ustawieniach, Wtyczki społeczności.
4. **Projekt Google.** Poprowadź użytkownika według `_jak-zainstalowac.md`, część 2 i 3: projekt, Gmail API, Platforma uwierzytelniania Google, klient typu Aplikacja komputerowa, użytkownicy testowi, opcjonalnie publikacja. Daj jedną czynność na wiadomość i poczekaj na "gotowe".
5. **Client ID i Secret.** Niech użytkownik wpisze je w Ustawienia, Poczta Gmail (albo podyktuje Ci i wpisz je do pola `clientId` i `clientSecret` w `~/.claude/poczta-gmail.json`). Poproś też o imię i nazwisko do pola w ustawieniach.
6. **Podłączenie kont.** Użytkownik w ustawieniach wtyczki dodaje konto (etykieta, adres) i klika Zaloguj. Uprzedź go o ostrzeżeniu "Google nie zweryfikowało tej aplikacji" (Zaawansowane, Przejdź) i o zaznaczeniu wszystkich zgód.
7. **Sprawdzenie.** Uruchom `node <vault>/.obsidian/plugins/poczta-gmail/cli.js konta`. Powinny wyjść podłączone skrzynki z liczbą nieprzeczytanych. Gdy jest błąd logowania, poproś o ponowne zalogowanie w ustawieniach.
8. **Opcjonalnie szablony maili (wybór szablonu).** Zapytaj, czy użytkownik chce maile z logo i podpisem. Jeśli tak, prowadź go po kolei (jedno pytanie na wiadomość):
   1. Uruchom `node <vault>/.obsidian/plugins/poczta-gmail/cli.js szablon-podglad --wszystkie` (otwiera przeglądarkę z pięcioma stylami: klasyczny, nowoczesny, minimalistyczny, elegancki, kolorowy). Poproś o wybór stylu.
   2. Zapytaj o kolor: granat, niebieski, zieleń, bordo, złoty, grafit, fiolet. Pokaż wybrany styl w tym kolorze: `szablon-podglad --styl <styl> --kolor <kolor>`. Gdy mu nie pasuje, zmień jedno i pokaż jeszcze raz.
   3. Zbierz dane do podpisu: imię i nazwisko, stanowisko, firma, telefon, e-mail, strona www (każde poza imieniem może zostać puste), oraz opcjonalnie ścieżki do logo i zdjęcia (PNG albo JPG; logo najlepiej przezroczyste PNG, zdjęcie kwadratowe).
   4. Wypełnij `<vault>/.obsidian/plugins/poczta-gmail/szablony.json` według wzoru `przyklad/szablony-ogolne.json` (jedna marka na jedno konto, pole `konto` = etykieta konta z ustawień wtyczki). Nie nadpisuj istniejących marek.
   5. Zrób szkic próbny: `node cli.js szablon <konto> --do <adres użytkownika> --temat "Test" --tresc "Test"` i poproś, żeby obejrzał go w Robocze. Zmiana stylu albo koloru to zmiana jednego słowa w `szablony.json`.
9. **Podsumowanie.** Powiedz jednym zdaniem, co działa, i że przy trybie "Testowanie" logowanie trzeba co 7 dni powtarzać, dopóki aplikacja Google nie zostanie opublikowana.

## Polecenia, które możesz potem wykonywać dla użytkownika

`node cli.js pomoc` pokazuje wszystkie: lista, czytaj, usun (do Kosza), archiwizuj, nadawcy, czarna-lista, wyslij (też `--zalacznik`), szablon, kolejka (maile do przejrzenia w oknie wtyczki). Wysyłaj maile dopiero po wyraźnym "tak" użytkownika.
