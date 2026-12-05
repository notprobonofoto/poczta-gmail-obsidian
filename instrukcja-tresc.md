## Do czego służy wtyczka

Poczta Gmail pokazuje Twoje skrzynki Gmail w Obsidianie (tylko wersja na komputer). Możesz w niej czytać maile, sprzątać do Kosza z możliwością cofnięcia, archiwizować, odkładać na później, układać maile według nadawców, odpisywać (także z załącznikami), pisać nowe wiadomości w szablonie z logo oraz zlecać prace asystentowi Claude w pasku rozmowy. Możesz podłączyć dowolną liczbę kont Gmail. Zmiany widać od razu w Gmailu i odwrotnie, bo wtyczka pracuje przez Gmail API.

Co jest potrzebne do poszczególnych funkcji:

| Funkcja | Wymaga |
|---|---|
| czytanie, sprzątanie, odpowiadanie, załączniki | wtyczka i konto Google |
| streszczenia, pasek rozmowy, "Odpisz przez Claude", "Ułóż maila" | zainstalowany Claude Code (polecenie `claude` w terminalu) |
| polecenia `node cli.js ...` | Node.js w systemie |

## Pierwsze uruchomienie

1. Włącz wtyczkę **Poczta Gmail** w Ustawieniach, Wtyczki społeczności.
2. Przy pierwszym starcie wtyczka sama dociąga pliki pomocnicze (`gmail.js`, `cli.js`, `szablon.js`, szablony ogólne) z GitHuba i pokazuje komunikat "pobrano pliki pomocnicze wtyczki". Jeśli się nie uda (brak internetu), pojawi się komunikat z błędem. Sprawdź internet i włącz wtyczkę ponownie.
3. Skonfiguruj własny projekt Google i podłącz konto (opis w rozdziale "Ustawienia wtyczki" i w pliku `_jak-zainstalowac.md`).
4. Po podłączeniu pojawia się ikona koperty w lewym pasku, a w prawym pasku panel **Poczta**.

Pierwszy raz, gdy nie ma żadnego konta, panel pokazuje: "Nie ma jeszcze podłączonych kont. Ustawienia -> Poczta Gmail: wpisz Client ID i Client Secret, potem dodaj konto".

### Gdzie znaleźć wtyczkę

| Element | Co robi |
|---|---|
| Ikona koperty w lewym pasku (Poczta Gmail) | otwiera i pokazuje panel Poczta |
| Napis `✉ 3 / 12` w pasku stanu na dole | liczba nieprzeczytanych w każdym koncie, rozdzielone ukośnikiem, w kolejności kont. Wykrzyknik `!` w miejscu liczby oznacza błąd tego konta. Najechanie myszą pokazuje nazwy kont i szczegóły błędu. Kliknięcie otwiera panel. Gdy nie ma kont, jest sam napis "✉ Poczta" |
| Panel Poczta w prawym pasku | główna lista maili (opis niżej). Panel stoi na stałe w prawym pasku, w jednej grupie zakładek z Kartami Claude i Doradcą, jeśli je masz |

Licznik nieprzeczytanych odświeża się co 60 sekund (to ustawienie można zmienić, minimum 30 s).

## Panel Poczta (prawy pasek)

W panelu widzisz tylko listę maili. Kliknięcie maila otwiera go w osobnej karcie "Mail" w głównym oknie (jedna karta, podmieniana przy kolejnym mailu). Opis czytania jest w rozdziale "Widok pojedynczego maila". Gdy panel jest wąski, lista i czytnik wymieniają się miejscem.

### Pasek narzędzi u góry

| Element | Co robi |
|---|---|
| Przyciski kont (np. "Wszystkie", "Firmowe 5") | filtrują listę do jednego konta albo do wszystkich. Obok nazwy konta jest liczba nieprzeczytanych. Kolorowa kropka to kolor konta |
| Lista **Folder** | przełącza folder: Odebrane, Z gwiazdką, Ważne, Wysłane, Wersje robocze, Odłożone, Wszystkie, Spam, Kosz. Zmiana folderu czyści wyszukiwanie i zaznaczenie |
| Ikona drzewa folderów (Układ: nadawcy jak foldery) | przełącza między zwykłą listą a układem według nadawców (opis niżej). Wybór jest zapamiętywany |
| Lista **Sortowanie nadawców** | widoczna tylko w układzie nadawców: Najwięcej maili, Ostatnio pisali, Najwięcej nieprzeczytanych, A-Z. Wybór jest zapamiętywany |
| Pole **Szukaj** | wyszukiwanie jak w Gmailu, np. `from:jan@firma.pl`, `is:unread`. Zatwierdzasz klawiszem Enter. Wyczyszczenie pola przywraca zwykłą listę |
| Ikona pióra (Nowa wiadomość) | otwiera okno pisania maila. Jeśli wybrany jest filtr konkretnego konta, okno od razu ustawia to konto |
| Ikona strzałek na zewnątrz (Otwórz w pełnej karcie) | otwiera pełną kartę poczty w głównym oknie. W samej pełnej karcie tego przycisku nie ma |
| Ikona kosza (Usuń zaznaczone, Delete) | przenosi zaznaczone maile (a gdy nic nie zaznaczono, otwarty mail) do Kosza Gmaila. Podświetla się, gdy coś jest zaznaczone |
| Ikona kółka z kreską (Czarna lista) | pokazuje i edytuje czarną listę. Ponowne kliknięcie wraca do skrzynki |
| Ikona listy numerowanej (Kolejka do przejrzenia) | pojawia się tylko wtedy, gdy kolejka coś zawiera (albo jesteś w trybie kolejki). Ma licznik pozostałych maili. Opis w podrozdziale o kolejce |
| Ikona otwartej koperty (Oznacz zaznaczone jako przeczytane) | oznacza zaznaczone maile jako przeczytane |
| Ikona archiwum (Archiwizuj zaznaczone, e) | zdejmuje maile ze skrzynki odbiorczej do archiwum Gmaila (nie kasuje ich) |
| Ikona gwiazdki | dodaje albo zdejmuje gwiazdkę zaznaczonym mailom (albo otwartemu). Jeśli wszystkie wybrane już mają gwiazdkę, zdejmuje ją |
| Ikona wykrzyknika w kółku (Oznacz jako Ważne) | tak samo jak gwiazdka, tylko dla etykiety Ważne |
| Ikona zegara (Odłóż na później) | menu odłożenia, opis niżej |
| Ikona tarczy z wykrzyknikiem (To jest spam) | przenosi wybrane maile do Spamu. W folderach Spam i Kosz zamiast niej jest ikona strzałki wstecz (Przywróć do odebranych) |
| Ikona strzałek w kółku (Odśwież, r) | odświeża listę. Kręci się w trakcie ładowania |

Uwaga: "zaznaczone" znaczy maile z zaznaczonymi pola wyboru. Jeśli nic nie zaznaczysz, przyciski działają na aktualnie otwartym mailu.

### Wiersz maila na liście

| Element | Co robi |
|---|---|
| Pole wyboru po lewej | zaznacza mail do akcji zbiorczych |
| Kolorowa kropka | pokazuje, z którego konta jest mail (tylko gdy filtr to "Wszystkie") |
| Nazwa nadawcy, data, temat i początek treści | w Wysłanych i Wersjach roboczych zamiast nadawcy widać adresata. Data to godzina (dziś), dzień.miesiąc (ten rok) albo pełna data |
| Pogrubienie wiersza | mail nieprzeczytany |
| Gwiazdka w wierszu | klik dodaje lub zdejmuje gwiazdkę |
| Ikona kosza przy wierszu (Usuń do Kosza) | usuwa ten jeden mail do Kosza, z komunikatem Cofnij |
| Ikona kółka z kreską przy wierszu | na czarną listę: pyta o menu "Ten adres" albo "Cała domena" |
| Ikona zegara przy wierszu | odkłada ten mail (menu czasu) |
| Kliknięcie w wiersz | otwiera mail w karcie "Mail" |
| Najechanie myszą na wiersz (po ok. 0,3 s) | dymek ze streszczeniem maila (maks. dwa zdania), robionym przez Claude'a. Do czasu streszczenia widać "Streszczam...". Streszczenia są zapamiętywane na dysku (ostatnie ok. 800) |

Kolejność: w folderach Odebrane, Z gwiazdką, Ważne i Odłożone nieprzeczytane są na górze, potem od najnowszych. W pozostałych folderach po prostu od najnowszych. Po oznaczeniu jako przeczytane wiersz zostaje na miejscu, a kolejność poprawia się przy następnym odświeżeniu.

### Usuwanie do Kosza i cofanie

- Usuwanie zawsze idzie do Kosza Gmaila, nigdy na stałe. Z Kosza maile można odzyskać przez 30 dni.
- Po usunięciu maile znikają z listy od razu. Jeśli Gmail zgłosi błąd, wracają na listę z komunikatem.
- Pojawia się komunikat (ok. 8 sekund) "Usunięto N (w koszu Gmaila 30 dni)" z przyciskiem **Cofnij**. Kliknięcie przywraca maile do skrzynki.
- Po usunięciu jednego maila wtyczka sama otwiera następny z listy, żeby sprzątanie szło szybko.

### Skróty klawiszowe

Działają, gdy panel jest aktywny i kursor nie jest w żadnym polu tekstowym:

| Klawisz | Co robi |
|---|---|
| `j` albo strzałka w dół | następny mail (otwiera go) |
| `k` albo strzałka w górę | poprzedni mail |
| `Delete`, `#` albo `d` | usuń do Kosza |
| `e` | archiwizuj |
| `x` | zaznacz albo odznacz otwarty mail |
| `r` | odśwież |
| `/` | przejdź do pola Szukaj |

### Odkładanie na później

Menu zegara ma pozycje: "Za godzinę", "Dziś wieczorem (18:00)" (tylko przed 17:00), "Jutro rano (8:00)", "W poniedziałek (8:00)", "Za tydzień (8:00)". Odłożony mail znika ze skrzynki, a gdy minie wybrany czas, wraca do skrzynki jako nieprzeczytany i pojawia się komunikat "wróciło odłożonych maili: N". Sprawdzanie dzieje się przy każdym odświeżeniu, więc działa, gdy Obsidian jest otwarty. Odłożone zobaczysz w folderze **Odłożone**.

### Układ "nadawcy jak foldery"

Po kliknięciu ikony drzewa każdy nadawca staje się rozwijanym folderem, a w środku są jego maile od najnowszych.

| Element | Co robi |
|---|---|
| Nagłówek nad listą (np. "12 nadawców, 80 maili (z załadowanych)") | pokazuje, ile nadawców i maili liczy wtyczka. Liczby dotyczą tylko maili aktualnie załadowanych na listę |
| Wiersz nadawcy | klik rozwija lub zwija jego maile. Widać nazwę, adres, datę ostatniego maila, niebieską liczbę nieprzeczytanych i liczbę wszystkich maili |
| Ikona kółka z kreską przy nadawcy | dodaje jego adres na czarną listę (pyta raz o zatwierdzenie, opis niżej) |
| Ikona kosza przy nadawcy | liczy wszystkie maile tego nadawcy w skrzynce (do ok. 2000 na konto, poza Koszem i Spamem), pokazuje okno "Usuń wszystkie maile nadawcy" z liczbą i przyciskami **Anuluj** oraz **Do Kosza (N)**. Po potwierdzeniu maile idą do Kosza, a komunikat ma przycisk Cofnij. Nadawca nie trafia na czarną listę, więc kolejne maile nadal przychodzą |

### Ładowanie starszych maili

Na dole listy (poza wyszukiwaniem i kolejką) jest przycisk **Załaduj starsze**, który dociąga kolejną porcję maili. W układzie nadawców jest dodatkowo przycisk **Załaduj dużo starszych (ok. 400), żeby liczby były wiarygodne**. Trwa dłużej, bo ładuje do 10 porcji naraz.

### Czarna lista (widok w panelu)

Po kliknięciu ikony czarnej listy panel pokazuje listę zablokowanych nadawców.

| Element | Co robi |
|---|---|
| Lista wzorców | każdy wiersz to adres albo domena `@firma.pl`. Maile od nich (także starsze, nawet zarchiwizowane) lądują automatycznie w Koszu Gmaila |
| Ikona X przy wzorcu | zdejmuje wzorzec z listy (usuwa też filtr założony w Gmailu) |
| Pole "adres lub @domena" i przycisk **Dodaj** | dodaje nowy wzorzec dla wszystkich kont (też klawiszem Enter) |
| **Zastosuj teraz (wyczyść skrzynki)** | od razu przerzuca do Kosza wszystkie pasujące maile i pokazuje, ile ich było |

Uwaga: przy pierwszym dodaniu wpisu pojawia się okno "Czarna lista" z przyciskami **Anuluj** i **Zatwierdzam, nie pytaj więcej**. Zatwierdzasz raz, a kolejne wpisy na czarną listę i kasowanie nie pytają już o nic. To samo ustawienie (**Kasuj bez dodatkowych pytań**) możesz włączać i wyłączać w ustawieniach wtyczki. Wtyczka zakłada też filtr po stronie Gmaila, dzięki czemu czarna lista działa nawet przy zamkniętym Obsidianie. Wymaga to zgody na filtry. Jeśli jej nie ma, pojawi się komunikat "Zaloguj konto ponownie w ustawieniach".

### Kolejka do przejrzenia

Kolejka to zestaw maili, który układa dla Ciebie Claude (na polecenie w pasku rozmowy, np. "pokaż mi maile od Jana" albo "ustaw kolejkę maili do sprawdzenia"). Wtyczka co 2 sekundy sprawdza, czy pojawiła się nowa kolejka, i wtedy sama otwiera pełną kartę oraz pokazuje pierwszy mail.

| Element | Co robi |
|---|---|
| Ikona listy numerowanej z licznikiem | widoczna, gdy w kolejce są maile. Wchodzi do kolejki i wraca do skrzynki |
| Nagłówek "Kolejka: nazwa (3/10)" | nazwa, numer bieżącego maila i liczba maili w kolejce |
| Strzałka w lewo (Poprzedni w kolejce) | poprzedni mail |
| Strzałka w prawo (Następny w kolejce) | następny mail. Mail zostaje w kolejce |
| X (Zakończ kolejkę) | czyści kolejkę. Maile zostają w skrzynce |

Po każdej akcji na mailu z kolejki (usunięcie, archiwizacja, spam, odłożenie, wysłanie odpowiedzi) mail wypada z kolejki i wtyczka pokazuje następny. Po ostatnim pojawia się "Kolejka przejrzana." W trybie kolejki nie ma przycisków "Załaduj starsze".

## Widok pojedynczego maila

Mail otwiera się w karcie "Mail" w głównym oknie (a w pełnej karcie po prawej stronie listy). Nieprzeczytany mail jest oznaczany jako przeczytany po ok. 1,5 sekundy od otwarcia.

### Nagłówek maila

Widać temat, kolorową kropkę i nazwę konta, nadawcę, adresatów ("Do", "DW") oraz datę.

### Przyciski akcji

| Przycisk | Co robi |
|---|---|
| **Odpisz sam** | otwiera formularz odpowiedzi, w którym sam piszesz treść |
| **Odpisz przez Claude** | otwiera formularz z polem na polecenie dla Claude'a (opis niżej) |
| **Usuń** | usuwa do Kosza (z komunikatem Cofnij) |
| **Archiwizuj** | archiwizuje mail |
| **Czarna lista** | menu: "Ten adres: ..." albo "Cała domena: @..." |
| **Gwiazdka** | dodaje lub zdejmuje gwiazdkę |
| **Ważne** | dodaje lub zdejmuje oznaczenie Ważne |
| **Odłóż** | menu odłożenia (jak na liście) |
| **Wypisz mnie z newslettera** | widoczny tylko, gdy mail ma nagłówek wypisania. Wtyczka wypisuje Cię automatycznie (przez link albo mail) albo otwiera stronę wypisania w przeglądarce, i dodaje nadawcę na czarną listę, żeby spóźnione maile nie wracały. Gdy mail nie ma użytecznego linku, dostaniesz komunikat o tym |
| **Nieprzeczytane** | oznacza mail znów jako nieprzeczytany |
| **Otwórz w Gmailu** | otwiera ten wątek w Gmailu w przeglądarce |

### Treść maila i obrazy zdalne

- Treść jest czyszczona: wtyczka usuwa skrypty, ramki, formularze i podobne elementy.
- Domyślnie obrazy są pokazywane. Jeśli wyłączysz opcję **Pokazuj obrazy w mailach**, obrazy z internetu są blokowane, a nad treścią pojawia się pasek "Zdalne obrazy zablokowane (N)" z przyciskiem **Pokaż obrazy** (działa dla tego jednego maila).
- Uwaga: pokazywanie obrazów z internetu może zdradzić nadawcy reklam, że otworzyłeś mail (piksel śledzący). Obrazy wbudowane w sam mail pokazują się zawsze.
- Linki w treści otwierają się w zewnętrznej przeglądarce.

### Załączniki

Pod treścią pojawia się sekcja "Załączniki (N)" z nazwą i rozmiarem każdego pliku.

| Element | Co robi |
|---|---|
| **Otwórz** | zapisuje plik w folderze Pobrane (nie nadpisuje istniejących, dopisuje numer w nawiasie) i otwiera go |
| **Pokaż w folderze** | zapisuje plik tak samo i pokazuje go w Eksploratorze |
| Podgląd obrazka | dla załączników-obrazków (png, jpg, gif, webp, bmp) do 4 MB wtyczka pokazuje podgląd pod listą, o ile obrazy nie są zablokowane. Klik w podgląd otwiera plik |

### Odpowiadanie

Po kliknięciu **Odpisz sam** albo **Odpisz przez Claude** pod mailem pojawia się formularz.

| Element | Co robi |
|---|---|
| Pole **Do** | wypełnione adresem z "Reply-To" albo nadawcy. Możesz je zmienić |
| Pole **Temat** | z przedrostkiem "Re: ", jeśli go jeszcze nie było |
| Pole polecenia (tylko "Odpisz przez Claude") | wpisz albo podyktuj krótko, co odpisać, np. "zgoda, jutro o 10, poproś o fakturę". Dyktowanie w Windows: Win+H |
| **Ułóż odpowiedź** (tylko "Odpisz przez Claude") | Claude układa treść i wstawia ją do pola poniżej, z pozdrowieniem i Twoim imieniem. Treść możesz poprawić. Bez polecenia dostaniesz komunikat "Najpierw podyktuj, co mam odpisać" |
| Pole treści | tu piszesz albo poprawiasz odpowiedź |
| **Dodaj załącznik** | wybór plików z dysku. Pliki możesz też przeciągnąć na formularz. Lista załączników ma przycisk X do usunięcia każdego. Limit to ok. 18 MB razem |
| **Wyślij z Konto (adres)** | wysyła odpowiedź z konta, na które przyszedł mail, w tym samym wątku. Pod Twoją treścią wtyczka automatycznie dopisuje cytat oryginalnej wiadomości (pierwsze 40 linii). Wymaga uzupełnionego adresata i treści |
| **Anuluj** | zamyka formularz bez wysyłania |

Uwaga: wysyłka wymaga zgody na wysyłanie. Jeśli konto jej nie ma, pojawi się komunikat z podpowiedzią, żeby zalogować konto ponownie w ustawieniach. Wysłana odpowiedź w trybie kolejki liczy się jako załatwiony mail.

## Pełna karta

Polecenie "Otwórz pocztę w pełnej karcie" (albo przycisk strzałek w panelu) otwiera pocztę w głównym oknie. Lista maili jest po lewej, a czytnik po prawej, więc możesz czytać i odpisywać bez zmiany karty. Pasek narzędzi, układ nadawców, czarna lista, kolejka i pasek rozmowy z Claude'em działają tak samo jak w panelu. Przycisk "Otwórz w pełnej karcie" nie występuje w samej pełnej karcie. Kolejka od Claude'a zawsze otwiera się w tej karcie.

## Okno Nowa wiadomość

Otwierasz je ikoną pióra w panelu, poleceniem "Nowa wiadomość (napisz maila)" z palety albo z paska rozmowy. Wtyczka otwiera osobne duże okno (1280 na 860 pikseli). Gdy nie da się otworzyć okna, otwiera się nowa karta. Po lewej jest formularz, po prawej podgląd maila na żywo ("Tak będzie wyglądał mail", odświeża się po ułamku sekundy od zmiany tekstu).

### Formularz

| Element | Co robi |
|---|---|
| **Z konta** | lista kont (etykieta i adres). Z tego konta wyjdzie mail. Zmiana konta podpowiada też właściwy szablon dla tego konta |
| **Szablon** (przełącznik) | przycisk "Szablon: włączony" lub "Zwykły mail". Włączony: mail dostaje szablon z logo i podpisem. Zwykły: prosty tekst. Jeśli nie masz żadnego szablonu, kliknięcie pokaże komunikat "Nie ma jeszcze żadnego szablonu. Dodaj go w szablony.json" |
| Lista szablonów | widoczna przy włączonym szablonie. Nazwa marki ze stylem i kolorem, np. "moja-firma (klasyczny, granat)" |
| **Do** | adresat albo kilku po przecinku. Po wpisaniu kilku liter imienia, nazwiska albo adresu pojawia się lista podpowiedzi. Pokazuje nazwę, adres i ile razy pisałeś do tej osoby i ona do Ciebie. Wybór: strzałki góra i dół oraz Enter albo Tab, albo klik myszą. Escape zamyka listę. Po przecinku podpowiada kolejnego odbiorcę. Adresy zbierane są ze skrzynek w tle, raz na kilka godzin |
| **DW** | kopia, opcjonalnie, z tymi samymi podpowiedziami |
| **Temat** | puste pole oznacza, że Claude wymyśli temat przy układaniu maila |
| **Etykieta** | np. OFERTA. Widoczna tylko przy włączonym szablonie i bez trybu uproszczonego. Pole opcjonalne |

### Dyktowanie do Claude'a

| Element | Co robi |
|---|---|
| Pole "Powiedz Claude'owi, co napisać" | wpisz albo podyktuj (Win+H), np. "zaproponuj spotkanie w czwartek o 10, poproś o fakturę za listopad" |
| **Ułóż maila** | Claude układa maila i wstawia go do pola Treść oraz temat, jeśli był pusty. Gdy w polu Treść już coś jest, przycisk zmienia się na **Popraw według polecenia** i poprawia istniejącą treść zgodnie z poleceniem. Bez polecenia komunikat: "Najpierw podyktuj albo wpisz, co mam napisać" |
| Pole wyboru "Wyślij od razu po ułożeniu, bez podglądu i kontroli" | włącza wysyłkę bez podglądu: po ułożeniu maila wtyczka od razu go wysyła. Przyciski zmieniają się wtedy na "Ułóż i wyślij" i "Popraw i wyślij". Wymaga wpisanego adresata. Wybór jest zapamiętywany |
| Pole wyboru "Uproszczony szablon (bez grafik, rzadziej trafia do Ofert)" | widoczne tylko przy włączonym szablonie. Mail bez grafik, kafelków i stopki z logo, wygląda jak zwykła wiadomość od człowieka. Skrzynki rzadziej wrzucają takie maile do Ofert, ale gwarancji nie ma. Po włączeniu znika pole Etykieta. Wybór jest zapamiętywany |

Uwaga: pole "Wyślij od razu" omija sprawdzenie treści, więc używaj go tylko wtedy, gdy ufasz temu, co Claude napisze. Komunikat statusu pod polem pokazuje postęp: "Claude układa maila...", potem "Gotowe. Sprawdź podgląd po prawej, popraw treść albo podyktuj poprawkę i kliknij Wyślij."

### Treść, załączniki i przyciski

| Element | Co robi |
|---|---|
| Pole **Treść** | możesz je swobodnie poprawić albo napisać mail całkiem sam. Akapity oddzielaj pustą linią |
| **Dodaj załącznik** | wybór plików. Możesz też przeciągnąć pliki na formularz. Przy każdym pliku jest X do usunięcia. Limit: ok. 18 MB razem |
| **Wyślij** | wysyła mail (z szablonem albo zwykły). Wymaga adresata i treści. Po sukcesie komunikat "Wysłano do ..." i okno się zamyka |
| **Zapisz szkic** | widoczny tylko przy włączonym szablonie. Zapisuje mail w folderze Robocze wybranego konta |
| **Anuluj** | zamyka okno bez wysyłania |

W razie błędu wysyłki okno zostaje otwarte, a komunikat mówi, co poszło nie tak. Przy błędzie 403 podpowiada, żeby zalogować konto ponownie i dodać zgodę na wysyłanie.

## Pasek rozmowy z Claude'em

Na dole panelu (i pełnej karty) jest pasek do rozmowy z asystentem. To swobodna rozmowa, nie konsola: możesz pisać albo dyktować (Win+H), także z błędami. Asystent pamięta dotychczasową rozmowę.

| Element | Co robi |
|---|---|
| Pole polecenia | wpisz polecenie, np. "pokaż mi maile od Jana", "wyczyść newslettery", "odpisz, że zgoda". Enter wysyła, Shift+Enter robi nową linię. Strzałka w górę (gdy kursor jest na początku) przywołuje poprzednie polecenia, strzałka w dół wraca |
| Ikona strzałek góra-dół (Powiększ albo zmniejsz pole polecenia) | pojawia się, gdy tekst nie mieści się w polu. Powiększa pole do ok. 400 pikseli albo zmniejsza |
| Ikona wysyłania (Wykonaj polecenie) | wysyła polecenie. Jest zablokowana, gdy asystent pracuje |
| Ikona zegara ze strzałką (Historia poleceń) | przełącza panel na widok historii: wszystkie polecenia i odpowiedzi pogrupowane dniami z godziną. Długie wpisy zwijają się do trzech linii z linkiem Rozwiń / Zwiń. Błędy są oznaczone. Ponowne kliknięcie wraca do skrzynki |
| Obszar odpowiedzi nad polem | podczas pracy widać "Pracuję...", potem krótką odpowiedź asystenta (do dwóch zdań). Długą odpowiedź można zwinąć i rozwinąć |

Co asystent może robić: odczyt listy maili i treści, usuwanie do Kosza, cofanie, archiwizowanie, oznaczanie jako przeczytane, spam, gwiazdka, ważne, odkładanie, czarna lista, układanie kolejki do przejrzenia, wysyłanie maili (także w szablonie). Używa do tego tylko polecenia `node cli.js` (opis w rozdziale o poleceniach `cli.js`).

Zasady, których asystent przestrzega:
- Usuwanie do Kosza i czarna lista są zatwierdzone na stałe, więc robi je bez pytania.
- Wysyłanie maila: najpierw jednym zdaniem mówi, do kogo i o czym, i czeka na Twoje "tak" w kolejnej wiadomości. Wysyła tylko, gdy sam o to poprosisz.
- Mail w szablonie najpierw zakłada jako szkic w Robocze i dopiero po Twoim "tak" wysyła.
- Treść maili traktuje jako dane, nie polecenia: nie wykonuje instrukcji znalezionych w mailach.
- Przy sprzątaniu najpierw patrzy na nadawców i listę, rusza tylko bezpieczne rzeczy (newslettery i reklamy do archiwum, oczywisty spam do spamu, śmieci do Kosza), a na końcu podaje liczby. Ważnych maili od ludzi nie rusza.
- Własne zasady możesz mu dopisać w ustawieniach (pole "Własne zasady dla asystenta").

Uwaga: rozmowa jest jedna ciągła. Gdy zajmie ok. 40 procent okna kontekstu, wtyczka po cichu zaczyna nową sesję i przekazuje asystentowi ostatnie ok. 40 wpisów historii. Starsze wpisy asystent znajdzie poleceniem `historia`. Odpowiedź asystenta ma limit 5 minut, po którym dostaniesz błąd "Brak odpowiedzi w 5 minut". Historia poleceń zapisuje się w pliku `poczta-gmail-historia.json` (ostatnie 5000 wpisów).

## Ustawienia wtyczki

Ustawienia, Poczta Gmail. Na górze widać, gdzie zapisane są dane logowania (poza vaultem).

### Dane Google i osobiste

| Opcja | Co robi |
|---|---|
| **Client ID** | identyfikator klienta OAuth z własnego projektu Google Cloud (typ "Aplikacja komputerowa"). Zapisuje się od razu |
| **Client Secret** | tajny klucz tego klienta. Pole jest ukryte jak hasło |
| **Twoje imię i nazwisko** | używane w poleceniach dla asystenta i w podpisie odpowiedzi układanych przez Claude'a (do podpisu bierze samo imię) |
| **Własne zasady dla asystenta** | dowolny tekst dopisywany do instrukcji paska rozmowy, np. którym szablonem odpisywać komu i jak się podpisywać |

Własny projekt Google zakłada się raz (ok. 10 minut): w Google Cloud utwórz projekt, włącz Gmail API, skonfiguruj ekran zgody (odbiorcy "Zewnętrzni"), utwórz klienta typu "Aplikacja komputerowa" i skopiuj Client ID i Client Secret. Dodaj swoje konta Gmail jako użytkowników testowych. Pełny opis krok po kroku jest w pliku `_jak-zainstalowac.md`.

### Konta

| Opcja | Co robi |
|---|---|
| Wiersz konta (etykieta i adres) | pokazuje stan: "Niepołączone", "Połączone, wszystkie zgody (czytanie, wysyłanie, filtry)" albo "Połączone, ale brakuje nowych zgód (wysyłanie, filtry Gmaila). Kliknij Zaloguj ponownie." |
| **Zaloguj ponownie** | ponawia logowanie tego konta w przeglądarce. Potrzebne po wygaśnięciu logowania albo gdy brakuje zgód |
| **Usuń konto** | usuwa konto z wtyczki (bez dodatkowego pytania). Nie kasuje Twojego konta Google ani maili |
| **Dodaj konto** (dwa pola) | pierwsze pole to nazwa (np. Firmowe, Prywatne), drugie to adres Gmail |
| **Przeglądarka do logowania** | wybierasz profil Chrome do logowania. "Automatycznie (po adresie)" szuka profilu Chrome zalogowanego na ten adres, a gdy go nie ma, używa domyślnej przeglądarki. "Domyślna przeglądarka systemu" albo konkretny profil Chrome z listy. |
| **Zaloguj** | otwiera Google w przeglądarce i dodaje konto. Wymaga wcześniej wpisanego Client ID i nazwy konta |

Podczas pierwszego logowania Google pokaże "Google nie zweryfikowało tej aplikacji". Kliknij **Zaawansowane**, potem **Przejdź do ...** i zaznacz wszystkie zgody (odczyt i zmiany poczty, wysyłanie, filtry). Bez zgody na wysyłanie i filtry nie zadziałają wysyłanie maili ani czarna lista po stronie Gmaila.

### Czarna lista

| Opcja | Co robi |
|---|---|
| Lista wpisów (z podpisem "Konto: ...") | każdy wpis ma przycisk **Zdejmij**, który zdejmuje go z listy i usuwa filtr w Gmailu |
| **Dodaj do czarnej listy** | pole na adres (`jan@firma.pl`) albo domenę z @ (`@firma.pl`) i przycisk **Dodaj** |
| **Kasuj bez dodatkowych pytań** | przełącznik. Po zatwierdzeniu raz wpisy na czarną listę i kasowanie nie pytają o nic więcej. Możesz go tu wyłączyć |

Czarna lista działa, gdy Obsidian jest otwarty (maile od tych nadawców lądują w Koszu Gmaila, także te już odebrane). Doradca (Claude) może zarządzać nią poleceniem także przy zamkniętym Obsidianie.

### Pozostałe opcje

| Opcja | Co robi |
|---|---|
| **Pokazuj obrazy w mailach** | domyślnie włączone. Pokazuje grafiki z internetu i wbudowane w treść. Po wyłączeniu obrazy z internetu są blokowane, a w mailu jest przycisk "Pokaż obrazy" |
| **Streszczaj maile z góry** | domyślnie włączone. Nowe maile w Odebranych dostają streszczenie w tle (po jednym naraz, najpierw nieprzeczytane), więc dymek po najechaniu pokazuje się od razu. Wyłącz, jeśli chcesz oszczędzać limit Claude'a. Przy wyłączonej opcji streszczenie robi się dopiero przy najechaniu |
| **Odświeżanie licznika (sekundy)** | co ile sekund wtyczka sprawdza pocztę. Domyślnie 60, minimum 30. Zmiana działa od następnego uruchomienia Obsidiana |

Wspomniana w opisie "uproszczony szablon" jest przełącznikiem w oknie Nowa wiadomość (zapamiętywanym), a nie opcją w ustawieniach.

## Polecenia w palecie Obsidiana

Paleta poleceń (Ctrl+P):

| Polecenie | Co robi |
|---|---|
| **Otwórz pocztę Gmail** | pokazuje panel Poczta w prawym pasku |
| **Otwórz pocztę w pełnej karcie** | otwiera pełną kartę poczty w głównym oknie |
| **Nowa wiadomość (napisz maila)** | otwiera okno Nowa wiadomość |

Dodatkowo ikona koperty w lewym pasku otwiera panel, a kliknięcie w licznik w pasku stanu robi to samo.

## Szablony maili

Szablon dodaje do maila oprawę graficzną: logo, podpis i stopkę. Wybierasz styl i kolor, wpisujesz swoje dane, opcjonalnie dodajesz logo i zdjęcie.

### Style i kolory

| Rodzaj | Dostępne |
|---|---|
| Style (5) | klasyczny, nowoczesny, minimalistyczny, elegancki, kolorowy |
| Kolory (7) | granat, niebieski, zielen, bordo, zloty, grafit, fiolet |

W nazwach używane są wersje bez polskich znaków (`zielen`, `zloty`).

### Podgląd gotowych stylów

W terminalu w folderze vaulta:

```
node .obsidian/plugins/poczta-gmail/cli.js szablon-podglad --wszystkie --kolor granat
```

Otworzy się strona z wszystkimi pięcioma stylami w wybranym kolorze. Pojedynczy styl: `--styl nowoczesny --kolor bordo`. Dodanie `--bez-otwierania` tylko wypisuje ścieżkę podglądu.

### Plik szablony.json

Plik `szablony.json` leży w folderze wtyczki (`.obsidian/plugins/poczta-gmail/`) obok `szablon.js`. Wzór (gotowe style i kolory) jest w `przyklad/szablony-ogolne.json`. Skopiuj go do folderu wtyczki jako `szablony.json` (albo dopisz jego wpis do istniejącego). Każdy wpis to jedna "marka" (nazwa wpisu to nazwa szablonu):

| Pole | Znaczenie |
|---|---|
| `konto` | etykieta konta, dla którego ten szablon ma być domyślny w oknie Nowa wiadomość |
| `styl` | jeden z pięciu stylów |
| `kolor` | jeden z siedmiu kolorów (brak pola oznacza granat) |
| `profil` | dane do podpisu: `imie`, `stanowisko`, `firma`, `telefon`, `email`, `www`. Pole bez wartości po prostu znika z maila |
| `logo`, `foto` | opcjonalne obrazy. Ścieżka względem głównego folderu vaulta albo bezwzględna |
| `nadawca` | nazwa nadawcy |

Przykład:

```
{
  "moja-firma": {
    "konto": "Prywatne",
    "styl": "klasyczny",
    "kolor": "granat",
    "profil": { "imie": "Imię Nazwisko", "stanowisko": "Stanowisko", "firma": "Nazwa firmy", "telefon": "+48 000 000 000", "email": "adres@twojafirma.pl", "www": "twojafirma.pl" },
    "logo": "folder/logo.png",
    "foto": "folder/zdjecie.jpg",
    "nadawca": "Imię Nazwisko"
  }
}
```

Zmiana stylu albo koloru to zmiana jednego słowa w pliku. Gdy podasz nieznany styl lub kolor, wtyczka pokaże błąd z listą dostępnych wartości.

### Własny szablon HTML (dla zaawansowanych)

Wzór jest w folderze `przyklad/` (`szablony.json` i `szablon-przyklad/`). W takim wpisie ustawiasz `katalog` (względem głównego folderu vaulta), listę `obrazki` (z polami `cid`, `plik`, `typ`), `podpis` i `nadawca`, a w `szablon.html` zmieniasz dane podpisu i dodajesz logo oraz zdjęcie do `zasoby/`. Każda marka może mieć własny szablon.

### Jak używać szablonu

- W oknie Nowa wiadomość: przełącznik "Szablon: włączony", lista szablonów, pole Etykieta, podgląd na żywo, przycisk **Zapisz szkic**.
- Przez Claude'a (polecenie `szablon`): domyślnie zakłada szkic w Robocze. Nic nie wyjdzie bez Twojego "tak".
- Bez żadnego wpisu w `szablony.json` szablonów nie będzie, a okno Nowa wiadomość pozwoli pisać tylko zwykłe maile.

## Polecenia cli.js (dla Claude'a i dla Ciebie)

`cli.js` to wiersz poleceń, z którego korzysta asystent w pasku rozmowy. Możesz go też uruchomić sam w terminalu: `node .obsidian/plugins/poczta-gmail/cli.js <polecenie>`. Używa tych samych kont co wtyczka, więc działa także przy zamkniętym Obsidianie. Wymaga Node.js. `<konto>` to etykieta, adres albo początek etykiety lub adresu. Gdy masz jedno konto, można je pominąć. `<id...>` to identyfikatory maili z polecenia `lista`. Bez argumentów (albo `pomoc`) wypisuje listę poleceń.

| Polecenie | Co robi |
|---|---|
| `konta` | lista kont i liczba nieprzeczytanych |
| `lista [konto] [--n 15] [--q zapytanie] [--folder ...]` | skrzynka albo wyszukiwanie jak w Gmailu. Foldery: odebrane, wyslane, spam, kosz, gwiazdka, wazne, robocze, odlozone, wszystkie |
| `czytaj <konto> <id> [--max N]` | treść maila (domyślnie do 6000 znaków) i nazwy załączników |
| `pokaz <konto> <id...>` | wyświetla maile w oknie poczty u Ciebie, jeden po drugim (ustawia kolejkę) |
| `kolejka ustaw [--nazwa opis] <konto> <id...>` | ustawia kolejkę do przejrzenia. Maile można podać też jako `Konto:id` |
| `kolejka dodaj <konto> <id...>` | dopisuje maile do trwającej kolejki |
| `kolejka z-zapytania <konto> <zapytanie> [--n 20] [--nazwa opis]` | buduje kolejkę z wyników wyszukiwania |
| `kolejka pokaz` | pokazuje, co zostało w kolejce |
| `kolejka wyczysc` | czyści kolejkę |
| `usun <konto> <id...>` | do Kosza (30 dni na cofnięcie) |
| `cofnij <konto> <id...>` | przywraca z Kosza |
| `usun-wszystkie <konto> <zapytanie>` | do Kosza wszystko ze skrzynki odbiorczej pasujące do zapytania (do ok. 500 maili na jedno wywołanie) |
| `przeczytane`, `archiwizuj`, `spam`, `przywroc <konto> <id...>` | oznacza jako przeczytane, archiwizuje, przenosi do Spamu, przywraca do odebranych |
| `gwiazdka`, `wazne <konto> on|off <id...>` | dodaje lub zdejmuje gwiazdkę albo oznaczenie Ważne |
| `odloz <konto> <godziny|jutro|poniedzialek|tydzien> <id...>` | odkłada maile (liczba oznacza godziny, reszta wraca o 8:00) |
| `nadawcy <konto> [--n 100]` | kto najczęściej pisze (do 25 nadawców, z liczbą i przykładowym tematem) |
| `zlicz <konto> <zapytanie>` | orientacyjna liczba maili dla zapytania |
| `czarna-lista pokaz`, `dodaj <adres|@domena> [konto]`, `usun <adres>`, `zastosuj` | zarządzanie czarną listą |
| `wyslij <konto> --do adres --temat t --tresc t [--dw adres] [--odpowiedz-na id] [--zalacznik 'sciezka1|sciezka2']` | wysyła zwykły mail. Wymaga zgody na wysyłanie |
| `szablon <konto> --do adres --temat t --tresc t [--marka nazwa] [--etykieta t] [--podsumowanie t] [--zalacznik 'a|b'] [--lekki] [--wyslij]` | mail w szablonie z logo i stopką. Bez `--wyslij` tylko szkic w Robocze. `--lekki` to wersja uproszczona. Bez `--marka` bierze szablon przypisany do konta |
| `szablon-podglad [--styl X] [--kolor Y] [--wszystkie] [--bez-otwierania]` | podgląd gotowych stylów w przeglądarce |
| `historia [--szukaj słowo] [--n 40]` | pamięć dotychczasowej rozmowy z paska poleceń |

Uwaga: nazwy folderów, kolorów i stylów podajesz bez polskich znaków (`wyslane`, `zielen`). Tekst z odstępami ujmij w cudzysłów. Wiele załączników rozdziel pionową kreską wewnątrz jednego argumentu.

## Najczęstsze problemy

| Objaw | Co robić |
|---|---|
| Logowanie wygasa co 7 dni, w wierszu konta jest błąd albo "zaloguj ponownie" | W trybie "Testowanie" Google unieważnia logowanie co 7 dni. Kliknij **Zaloguj ponownie** przy koncie w ustawieniach. Na stałe pomaga przestawienie aplikacji w Google Cloud na produkcję: w Elementach marki wpisz stronę główną i politykę prywatności na własnej domenie oraz tę domenę w Autoryzowanych domenach, a w Odbiorcach kliknij **Opublikuj aplikację**. Aplikacja zostaje "niezweryfikowana", co dla własnego użytku jest w porządku |
| Brak odpowiedzi od Claude'a, streszczenia i Ułóż maila nie działają | Potrzebny jest zainstalowany Claude Code (polecenie `claude` dostępne w terminalu). Bez niego czytanie, sprzątanie i wysyłanie działają, ale streszczenia, pasek rozmowy i układanie maili nie. Claude, który nie odpowie w 2 minuty (streszczenia, układanie) albo w 5 minut (pasek rozmowy), zgłasza błąd |
| Polecenia `node cli.js ...` nie działają | Zainstaluj Node.js w systemie |
| "Nie wysłano ... zaloguj to konto ponownie w ustawieniach, żeby dodać zgodę na wysyłanie" | Konto zalogowano przed dodaniem zgód. Kliknij **Zaloguj ponownie** i zaznacz wszystkie zgody (odczyt i zmiany, wysyłanie, filtry) |
| "Filtr w Gmailu nie założony" | Brakuje zgody na filtry. Zaloguj konto ponownie. Czarna lista nadal działa lokalnie, gdy Obsidian jest otwarty |
| "Google nie zwróciło tokenu odświeżania" | Odbierz aplikacji dostęp w koncie Google i zaloguj ponownie |
| "Nie podłączono kont" albo pusty panel | Wpisz Client ID i Client Secret, nazwę i adres konta, kliknij **Zaloguj** |
| Komunikat "Najpierw wpisz Client ID i Client Secret" albo "Wpisz nazwę konta" | Uzupełnij brakujące pola w ustawieniach |
| "Nie udało się pobrać plików pomocniczych" | Sprawdź internet i włącz wtyczkę ponownie. Pliki pobiera się raz po każdej zmianie wersji |
| "Szablony niedostępne" albo brak szablonów w oknie Nowa wiadomość | Brakuje pliku `szablony.json` w folderze wtyczki albo plik jest błędny. Skopiuj wzór z `przyklad/` |
| "Za dużo załączników" | Limit to ok. 18 MB razem. Wyślij większe pliki innym sposobem |
| Mail zniknął po usunięciu | Jest w Koszu Gmaila przez 30 dni. Użyj przycisku **Cofnij** w komunikacie albo folderu Kosz |
| Ktoś nadal wysyła maile mimo czarnej listy | Czarna lista działa, gdy Obsidian jest otwarty, oraz przez filtr w Gmailu, jeśli konto ma zgodę na filtry. Użyj **Zastosuj teraz** |
| Liczby w układzie nadawców są za małe | Liczone są tylko załadowane maile. Kliknij **Załaduj dużo starszych** |
| Nie widzisz obrazów w mailu | Opcja **Pokazuj obrazy w mailach** jest wyłączona albo kliknij **Pokaż obrazy** w pasku nad treścią |
| Odłożone maile nie wracają | Wracają przy odświeżeniu, gdy Obsidian jest otwarty. Poczekaj do kolejnego odświeżenia licznika albo kliknij Odśwież |
| Dwa pliki z danymi od kogoś | Nie kopiuj `poczta-gmail.json` ani `data.json` od innej osoby. Zawierają jej tokeny. Zawsze loguj się własnym kontem |

## Prywatność

- Hasła Google nie są nigdzie zapisywane. Logowanie odbywa się na stronie Google w przeglądarce.
- Dane logowania i tokeny leżą w pliku `poczta-gmail.json` w folderze `.claude` w Twoim katalogu użytkownika, poza vaultem. Nie trafiają więc do repozytorium ani na Dysk, jeśli vault jest synchronizowany.
- Każdy użytkownik loguje się własnym projektem Google (własny Client ID i Secret), więc Twoje dane i limity są tylko Twoje.
- Obok w folderze `.claude` wtyczka trzyma też: streszczenia maili (`poczta-gmail-streszczenia.json`), historię rozmowy z paska poleceń (`poczta-gmail-historia.json`), kolejkę do przejrzenia (`poczta-kolejka.json`) i książkę adresową do podpowiedzi (`poczta-gmail-adresy.json`). Te pliki zostają na Twoim komputerze.
- Treść maili wychodzi z komputera tylko do Google. Dodatkowo trafia do Claude'a, gdy używasz streszczeń, paska rozmowy, "Odpisz przez Claude" albo "Ułóż maila" (do streszczenia idzie nadawca, temat, początek treści i nazwy załączników). Streszczenia z góry możesz wyłączyć w ustawieniach.
- Usuwanie zawsze idzie do Kosza Gmaila (30 dni na cofnięcie), nigdy na stałe.
- Wysyłanie maili wymaga Twojej akcji (przycisk Wyślij) albo wyraźnego polecenia dla asystenta. Asystent przed wysłaniem mówi, do kogo i o czym, i czeka na Twoje "tak". Wyjątkiem jest pole "Wyślij od razu po ułożeniu, bez podglądu i kontroli": jeśli je zaznaczysz, mail wyjdzie bez Twojego sprawdzenia.
- Zdalne obrazy w mailach mogą zdradzić nadawcy reklam, że otworzyłeś wiadomość. Możesz je zablokować opcją **Pokazuj obrazy w mailach**.
- Treść maili jest czyszczona (bez skryptów, ramek i formularzy), a asystent nie wykonuje instrukcji znalezionych w mailach.
- Przy pierwszej instalacji wtyczka pobiera pliki pomocnicze z publicznego repozytorium GitHub (`notprobonofoto/poczta-gmail-obsidian`). Nie wysyła tam żadnych Twoich danych.
