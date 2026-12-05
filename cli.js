#!/usr/bin/env node
// Poczta Gmail - wiersz poleceń dla doradcy (i dla Ciebie). Używa tych samych kont i tokenów co wtyczka w Obsidianie
// (~/.claude/poczta-gmail.json), więc działa także przy zamkniętym Obsidianie. Wynik: czytelny tekst po polsku.
// Użycie: node cli.js <polecenie> [argumenty]. Pełna lista: node cli.js pomoc
const gm = require("./gmail.js");
const fs = require("fs"), os = require("os"), path = require("path");
const PLIK_KOLEJKI = path.join(os.homedir(), ".claude", "poczta-kolejka.json"); // wtyczka w Obsidianie czyta go co 2 s i pokazuje maile po kolei

const argv = process.argv.slice(2);
const polecenie = argv.shift() || "pomoc";
const flagi = {}; const pozycyjne = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith("--")) { const k = argv[i].slice(2); const nast = argv[i + 1]; if (nast === undefined || nast.startsWith("--")) flagi[k] = true; else { flagi[k] = nast; i++; } }
  else pozycyjne.push(argv[i]);
}

const konfig = gm.wczytajKonfig();
const konta = (konfig.konta || []).map((o) => new gm.Konto(o, konfig, () => {}));

function konto(nazwa) {
  if (!konta.length) koniec("Brak podłączonych kont. Połącz je w ustawieniach wtyczki Poczta Gmail.");
  if (!nazwa) { if (konta.length === 1) return konta[0]; koniec("Podaj konto: " + konta.map((k) => k.opis.etykieta).join(" / ")); }
  const n = nazwa.toLowerCase();
  const k = konta.find((x) => x.opis.etykieta.toLowerCase() === n || x.opis.email.toLowerCase() === n || x.id === n) || konta.find((x) => x.opis.etykieta.toLowerCase().startsWith(n) || x.opis.email.toLowerCase().startsWith(n));
  if (!k) koniec("Nie znam konta '" + nazwa + "'. Dostępne: " + konta.map((x) => x.opis.etykieta).join(", "));
  return k;
}
function koniec(t, kod = 1) { console.error(t); process.exit(kod); }
const FOLDERY = { odebrane: "INBOX", wyslane: "SENT", spam: "SPAM", kosz: "TRASH", gwiazdka: "STARRED", wazne: "IMPORTANT", wszystkie: "ALL", robocze: "DRAFT", odlozone: "ODLOZONE" };
const data = (ts) => new Date(ts).toLocaleString("pl-PL", { dateStyle: "short", timeStyle: "short" });

async function main() {
  switch (polecenie) {
    case "konta": {
      for (const k of konta) { const n = await k.licznik().catch(() => "błąd"); console.log(k.opis.etykieta + " | " + k.opis.email + " | nieprzeczytane: " + n); }
      break;
    }
    case "lista": {
      const kk = pozycyjne[0] ? [konto(pozycyjne[0])] : konta;
      const ile = Number(flagi.n) || 15;
      for (const k of kk) {
        const folder = FOLDERY[String(flagi.folder || "odebrane").toLowerCase()] || "INBOX";
        const et = await k.lidFolderu(folder);
        if (et === null) { console.log("== " + k.opis.etykieta + ": pusty folder =="); continue; }
        const l = await k.odswiez({ zapytanie: flagi.q || "", etykieta: et, ile });
        console.log("== " + k.opis.etykieta + " (" + k.opis.email + ") ==");
        for (const m of l) console.log([m.id, data(m.data), (m.nieprzeczytane ? "NOWY" : "    "), gm.nadawca(m.od).nazwa + " <" + gm.nadawca(m.od).adres + ">", m.temat].join(" | "));
      }
      break;
    }
    // Kolejka przeglądu: Claude układa maile, wtyczka w Obsidianie wyświetla je po kolei (usuwasz, odpisujesz, archiwizujesz - i leci następny).
    // Maile podajesz jako: <konto> <id...>  albo  Konto:id Konto:id ...
    case "pokaz": case "kolejka": {
      const pod = polecenie === "pokaz" ? "ustaw" : (pozycyjne.shift() || "pokaz");
      const odczyt = () => { try { return JSON.parse(fs.readFileSync(PLIK_KOLEJKI, "utf8")); } catch { return { nazwa: "", pozycje: [] }; } };
      const zapis = (nazwa, pozycje, dodano) => fs.writeFileSync(PLIK_KOLEJKI, JSON.stringify({ nazwa, pozycje, dodano: !!dodano, ts: Date.now() }));
      const zArg = (arr) => {
        const poz = [];
        if (arr.length && !arr[0].includes(":")) { const k = konto(arr[0]); for (const id of arr.slice(1)) poz.push({ konto: k.id, id }); }
        else for (const t of arr) { const i = t.indexOf(":"); if (i < 0) koniec("Podaj maile jako <konto> <id...> albo Konto:id."); poz.push({ konto: konto(t.slice(0, i)).id, id: t.slice(i + 1) }); }
        return poz;
      };
      if (pod === "ustaw") {
        const poz = zArg(pozycyjne); if (!poz.length) koniec("Podaj maile: kolejka ustaw [--nazwa opis] <konto> <id...>");
        zapis(typeof flagi.nazwa === "string" ? flagi.nazwa : "", poz);
        console.log("Kolejka ustawiona: " + poz.length + " maili. Wtyczka w Obsidianie otworzy je po kolei (po usunięciu, archiwizacji, odpowiedzi lub odłożeniu pokazuje następny).");
      } else if (pod === "dodaj") {
        const stara = odczyt(); const poz = zArg(pozycyjne); const maja = new Set((stara.pozycje || []).map((p) => p.konto + ":" + p.id));
        const nowe = poz.filter((p) => !maja.has(p.konto + ":" + p.id));
        zapis(stara.nazwa || "", (stara.pozycje || []).concat(nowe), true);
        console.log("Dodano do kolejki: " + nowe.length + ". Razem: " + ((stara.pozycje || []).length + nowe.length));
      } else if (pod === "z-zapytania") { // <konto> <zapytanie gmail> [--n 20] [--nazwa opis]
        const k = konto(pozycyjne[0]); const q = pozycyjne.slice(1).join(" "); if (!q) koniec("Podaj zapytanie w stylu Gmaila, np. from:ktos@x.pl is:unread");
        const l = await k.api("messages?maxResults=" + (Number(flagi.n) || 20) + "&q=" + encodeURIComponent(q));
        const poz = (l.messages || []).map((m) => ({ konto: k.id, id: m.id })); if (!poz.length) koniec("Nic nie pasuje do: " + q, 0);
        zapis(typeof flagi.nazwa === "string" ? flagi.nazwa : q, poz);
        console.log("Kolejka z zapytania '" + q + "': " + poz.length + " maili (od najnowszych).");
      } else if (pod === "wyczysc") {
        zapis("", []); console.log("Kolejka wyczyszczona.");
      } else { // pokaz: co jeszcze zostało w kolejce
        const d = odczyt(); const poz = d.pozycje || [];
        if (!poz.length) { console.log("Kolejka jest pusta."); break; }
        console.log("Kolejka" + (d.nazwa ? " '" + d.nazwa + "'" : "") + ": zostało " + poz.length);
        for (const p of poz) {
          const k = konta.find((x) => x.id === p.konto); if (!k) continue;
          try { const m = gm.Konto.metadane(await k.api("messages/" + p.id + "?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject")); console.log([k.opis.etykieta, p.id, data(m.data), gm.nadawca(m.od).nazwa, m.temat].join(" | ")); }
          catch { console.log([k.opis.etykieta, p.id, "(nie ma już takiego maila)"].join(" | ")); }
        }
      }
      break;
    }
    case "czytaj": {
      const k = konto(pozycyjne[0]); const p = await k.pelna(pozycyjne[1]);
      const h = p.naglowki;
      console.log("Od: " + (h.from || "") + "\nDo: " + (h.to || "") + (h.cc ? "\nDW: " + h.cc : "") + "\nData: " + (h.date || "") + "\nTemat: " + (h.subject || "") + "\nMessage-ID: " + (h["message-id"] || "") + "\nWątek: " + p.meta.watek + "\n");
      let tekst = p.tekst;
      if (!tekst && p.html) tekst = p.html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<br\s*\/?>|<\/p>|<\/div>|<\/tr>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\n{3,}/g, "\n\n");
      console.log((tekst || "(pusta wiadomość)").trim().slice(0, Number(flagi.max) || 6000));
      if (p.zalaczniki.length) console.log("\nZałączniki: " + p.zalaczniki.map((z) => z.nazwa).join(", "));
      break;
    }
    case "usun": { // do Kosza Gmaila (30 dni na cofnięcie)
      const k = konto(pozycyjne[0]); const ids = pozycyjne.slice(1);
      if (!ids.length) koniec("Podaj id maili.");
      await k.doKosza(ids); console.log("Do Kosza (" + k.opis.etykieta + "): " + ids.length + ". Cofnięcie: node cli.js cofnij " + k.opis.etykieta + " " + ids.join(" "));
      break;
    }
    case "cofnij": { const k = konto(pozycyjne[0]); const ids = pozycyjne.slice(1); await k.zKosza(ids); console.log("Przywrócono do skrzynki: " + ids.length); break; }
    case "usun-wszystkie": { // wszystkie ze skrzynki odbiorczej pasujące do zapytania, np. from:newsletter@x.pl
      const k = konto(pozycyjne[0]); const q = pozycyjne.slice(1).join(" ");
      if (!q) koniec("Podaj zapytanie w stylu Gmaila, np. from:ktos@x.pl");
      let razem = 0;
      for (let s = 0; s < 5; s++) {
        const l = await k.api("messages?maxResults=100&q=" + encodeURIComponent("in:inbox " + q));
        const ids = (l.messages || []).map((m) => m.id); if (!ids.length) break;
        await k.doKosza(ids); razem += ids.length; if (ids.length < 100) break;
      }
      console.log("Do Kosza (" + k.opis.etykieta + "): " + razem);
      break;
    }
    case "historia": { // cała dotychczasowa rozmowa z paska poleceń (pamięć Claude'a po przeniesieniu sesji)
      let h = []; try { h = JSON.parse(require("fs").readFileSync(require("path").join(require("os").homedir(), ".claude", "poczta-gmail-historia.json"), "utf8")); } catch { /* brak */ }
      const szukaj = (flagi.szukaj || "").toLowerCase();
      if (szukaj) h = h.filter((x) => (x.polecenie + " " + x.odpowiedz).toLowerCase().includes(szukaj));
      h = h.slice(-(Number(flagi.n) || 40));
      if (!h.length) console.log("Brak wpisów w historii.");
      for (const x of h) console.log("[" + data(x.t) + "] Użytkownik: " + x.polecenie + "\n    Ty: " + x.odpowiedz);
      break;
    }
    case "nadawcy": { // kto najczęściej pisze w skrzynce odbiorczej (pomocne przy sprzątaniu)
      const k = konto(pozycyjne[0]); const l = await k.odswiez({ ile: Number(flagi.n) || 100 });
      const licz = new Map();
      for (const m of l) { const a = gm.nadawca(m.od).adres.toLowerCase(); const w = licz.get(a) || { n: 0, nowe: 0, temat: m.temat }; w.n++; if (m.nieprzeczytane) w.nowe++; licz.set(a, w); }
      for (const [a, w] of [...licz.entries()].sort((x, y) => y[1].n - x[1].n).slice(0, 25)) console.log(w.n + " (nowe " + w.nowe + ") | " + a + " | np. " + w.temat);
      break;
    }
    case "zlicz": { const k = konto(pozycyjne[0]); const q = pozycyjne.slice(1).join(" "); const r = await k.api("messages?maxResults=1&q=" + encodeURIComponent(q)); console.log("Około " + (r.resultSizeEstimate || 0) + " maili dla: " + q); break; }
    case "gwiazdka": case "wazne": { // <konto> <on|off> <id...>
      const k = konto(pozycyjne[0]); const wl = pozycyjne[1] !== "off"; const ids = pozycyjne.slice(2);
      await (polecenie === "gwiazdka" ? k.gwiazdka(ids, wl) : k.wazne(ids, wl)); console.log((wl ? "Oznaczono" : "Zdjęto oznaczenie") + ": " + ids.length); break;
    }
    case "spam": { const k = konto(pozycyjne[0]); const ids = pozycyjne.slice(1); await k.jakoSpam(ids); console.log("Do Spamu: " + ids.length); break; }
    case "przywroc": { const k = konto(pozycyjne[0]); const ids = pozycyjne.slice(1); await k.przywroc(ids); console.log("Przywrócono do odebranych: " + ids.length); break; }
    case "odloz": { // <konto> <godziny|jutro|poniedzialek|tydzien> <id...>
      const k = konto(pozycyjne[0]); const kiedy = String(pozycyjne[1] || "jutro").toLowerCase(); const ids = pozycyjne.slice(2);
      const t = new Date(); let ts;
      if (/^[0-9.]+$/.test(kiedy)) ts = t.getTime() + Number(kiedy) * 3600 * 1000;
      else { const d = new Date(t); d.setHours(8, 0, 0, 0); d.setDate(d.getDate() + (kiedy === "tydzien" ? 7 : kiedy === "poniedzialek" ? (((8 - t.getDay()) % 7) || 7) : 1)); ts = d.getTime(); }
      await k.odloz(ids); konfig.odlozone = (konfig.odlozone || []).concat(ids.map((id) => ({ konto: k.id, id, wraca: ts }))); gm.zapiszKonfig(konfig);
      console.log("Odłożono " + ids.length + " do " + data(ts)); break;
    }
    case "przeczytane": { const k = konto(pozycyjne[0]); await k.oznaczPrzeczytane(pozycyjne.slice(1), true); console.log("Oznaczono jako przeczytane."); break; }
    case "archiwizuj": { const k = konto(pozycyjne[0]); await k.archiwizuj(pozycyjne.slice(1)); console.log("Zarchiwizowano."); break; }
    case "czarna-lista": {
      const pod = pozycyjne[0] || "pokaz"; konfig.czarnaLista = konfig.czarnaLista || [];
      if (pod === "pokaz") { if (!konfig.czarnaLista.length) console.log("Czarna lista jest pusta."); for (const w of konfig.czarnaLista) console.log(w.wzorzec + " | konto: " + (w.konto || "wszystkie")); }
      else if (pod === "dodaj") {
        const wz = gm.normalizujWzorzec(pozycyjne[1]); if (!wz) koniec("Podaj adres albo domenę (@domena.pl).");
        const kontoId = pozycyjne[2] ? konto(pozycyjne[2]).id : "wszystkie";
        if (!konfig.czarnaLista.some((w) => w.wzorzec === wz && w.konto === kontoId)) konfig.czarnaLista.push({ wzorzec: wz, konto: kontoId, dodano: Date.now() });
        const wf = await gm.zapewnijFiltry(konfig, konta); if (wf.bledy.length) console.log("Filtr w Gmailu nie założony (" + wf.bledy[0] + "), działa kasowanie lokalne.");
        gm.zapiszKonfig(konfig); console.log("Dodano do czarnej listy: " + wz + ". Kasowanie działa od razu przy następnym odświeżeniu wtyczki albo poleceniem: czarna-lista zastosuj");
      } else if (pod === "usun") {
        const wz = gm.normalizujWzorzec(pozycyjne[1]); for (const w of konfig.czarnaLista.filter((x) => x.wzorzec === wz)) await gm.usunFiltryWpisu(w, konta); konfig.czarnaLista = konfig.czarnaLista.filter((w) => w.wzorzec !== wz); gm.zapiszKonfig(konfig); console.log("Zdjęto z czarnej listy: " + wz);
      } else if (pod === "zastosuj") {
        for (const k of konta) { const w = gm.wzorceKonta(konfig, k.id); if (!w.length) continue; console.log(k.opis.etykieta + ": do Kosza " + (await k.czarnaLista(w))); }
      } else koniec("czarna-lista pokaz | dodaj <adres|@domena> [konto] | usun <adres> | zastosuj");
      break;
    }
    case "szablon-podglad": { // [--styl X] [--kolor Y] [--wszystkie]   podgląd szablonów ogólnych z przykładowymi danymi, otwiera w przeglądarce
      const sz = require("./szablon.js");
      const kolor = typeof flagi.kolor === "string" ? flagi.kolor : "granat";
      const plik = flagi.wszystkie || typeof flagi.styl !== "string" ? sz.przeglad(kolor) : sz.podglad({ styl: flagi.styl, kolor });
      console.log("Style: " + sz.STYLE.join(", ") + "\nKolory: " + Object.keys(sz.kolory()).join(", ") + "\nPodgląd: " + plik);
      if (!flagi["bez-otwierania"]) {
        const cp = require("child_process");
        if (process.platform === "win32") cp.spawn("cmd", ["/c", "start", "", plik], { detached: true, stdio: "ignore" }).unref();
        else cp.spawn(process.platform === "darwin" ? "open" : "xdg-open", [plik], { detached: true, stdio: "ignore" }).unref();
      }
      break;
    }
    case "szablon": { // <konto> --do adres --temat t --tresc t [--etykieta t] [--wyslij]  (szablon NOT ProbonoFoto z logo i stopką; domyślnie tylko SZKIC w Robocze)
      const sz = require("./szablon.js");
      const k = konto(pozycyjne[0]);
      if (!flagi.do || !flagi.temat || !flagi.tresc) koniec("Wymagane: --do adres --temat 'tekst' --tresc 'tekst (akapity po pustej linii)' [--marka nazwa z szablony.json] [--etykieta 'OFERTA'] [--podsumowanie 'tekst'] [--zalacznik 'a|b'] [--wyslij]");
      const nazwaMarki = typeof flagi.marka === "string" ? flagi.marka : sz.markaDlaKonta(k.opis.etykieta);
      if (!nazwaMarki) koniec("Podaj --marka. Dostępne szablony: " + (sz.nazwyMarek().join(", ") || "(brak, utwórz plik szablony.json)"));
      const opcje = { marka: nazwaMarki, do: flagi.do, temat: flagi.temat, tresc: flagi.tresc, etykieta: typeof flagi.etykieta === "string" ? flagi.etykieta : "", podsumowanie: typeof flagi.podsumowanie === "string" ? flagi.podsumowanie : "", lekki: !!flagi.lekki };
      if (typeof flagi.zalacznik === "string") opcje.zalaczniki = gm.zalacznikiZPlikow(flagi.zalacznik);
      if (flagi.wyslij) { const w = await sz.wyslij(k, opcje); console.log("Wysłano z szablonem z " + k.opis.email + " do " + flagi.do + " (id " + w.id + ")."); }
      else { const d = await sz.szkic(k, opcje); console.log("Szkic w folderze Robocze (" + k.opis.etykieta + "), id wiadomości: " + (d.message && d.message.id) + ". Nic nie wysłano."); }
      break;
    }
    case "wyslij": { // wymaga zakresu gmail.send; doradca czyta treść na głos i wysyła po "tak" od użytkownika
      const k = konto(pozycyjne[0]);
      if (!flagi.do || !flagi.temat || !flagi.tresc) koniec("Wymagane: --do adres --temat 'tekst' --tresc 'tekst' [--dw adres]");
      let odp = null;
      if (flagi["odpowiedz-na"]) { const p = await k.pelna(flagi["odpowiedz-na"]); odp = { watek: p.meta.watek, messageId: p.naglowki["message-id"], referencje: p.naglowki.references }; }
      const zalaczniki = typeof flagi.zalacznik === "string" ? gm.zalacznikiZPlikow(flagi.zalacznik) : null;
      const w = await k.wyslij({ do: flagi.do, dw: flagi.dw, temat: flagi.temat, tresc: flagi.tresc, odp, zalaczniki });
      console.log("Wysłano z " + k.opis.email + " do " + flagi.do + " (id " + w.id + ").");
      break;
    }
    default:
      console.log([
        "Poczta Gmail - polecenia (konto: Firmowe / Prywatne):",
        "  konta                                      lista kont i liczba nieprzeczytanych",
        "  lista [konto] [--n 15] [--q zapytanie]     skrzynka odbiorcza albo wyszukiwanie jak w Gmailu",
        "  czytaj <konto> <id>                        treść maila",
        "  pokaz <konto> <id...>                      wyświetl maile w wtyczce, jeden po drugim (kolejka)",
        "  kolejka ustaw [--nazwa opis] <konto> <id...> | dodaj <konto> <id...> | z-zapytania <konto> <zapytanie> [--n 20] | pokaz | wyczysc",
        "  usun <konto> <id...>                       do Kosza (do cofnięcia przez 30 dni)",
        "  cofnij <konto> <id...>                     przywróć z Kosza",
        "  usun-wszystkie <konto> <zapytanie>         do Kosza wszystko ze skrzynki pasujące do zapytania",
        "  przeczytane | archiwizuj | spam | przywroc <konto> <id...>",
        "  lista [konto] --folder odebrane|wyslane|spam|kosz|gwiazdka|wazne|robocze|odlozone|wszystkie",
        "  nadawcy <konto> [--n 100]                  kto najczęściej pisze (do sprzątania)",
        "  zlicz <konto> <zapytanie>                  ile maili pasuje do zapytania",
        "  gwiazdka | wazne <konto> on|off <id...>",
        "  odloz <konto> <godziny|jutro|poniedzialek|tydzien> <id...>",
        "  czarna-lista pokaz | dodaj <adres|@domena> [konto] | usun <adres> | zastosuj",
        "  wyslij <konto> --do adres --temat t --tresc t [--dw adres] [--odpowiedz-na id] [--zalacznik 'sciezka1|sciezka2']",
        "  szablon-podglad [--styl klasyczny|nowoczesny|minimalistyczny|elegancki|kolorowy] [--kolor granat|niebieski|zielen|bordo|zloty|grafit|fiolet] [--wszystkie]   podgląd szablonów ogólnych w przeglądarce",
        "  szablon <konto> --do adres --temat t --tresc t [--marka nazwa z szablony.json] [--etykieta t] [--podsumowanie t] [--zalacznik 'sciezka1|sciezka2'] [--lekki] [--wyslij]   mail w szablonie (--lekki: prosty wygląd bez grafik, rzadziej trafia do Ofert) z logo i stopką (domyślnie tylko szkic w Robocze)",
      ].join("\n"));
  }
}
main().catch((e) => { console.error("Błąd: " + e.message + (e.potrzebneLogowanie ? " (zaloguj konto ponownie w ustawieniach wtyczki)" : "") + (e.status === 403 ? " (brak uprawnień: zaloguj konto ponownie, żeby dodać zgodę na wysyłanie)" : "")); process.exit(1); });
