// Szablony maili z logo i stopką (obrazki wbudowane w wiadomość przez cid). Zakłada SZKIC w Gmailu, niczego nie wysyła,
// dopóki nie wywołasz wysyłki osobno.
//
// Marki (szablony) opisuje plik szablony.json obok tego pliku (każdy użytkownik ma własny). Przykład: przyklad/szablony.json.
//   {
//     "moja-firma": {
//       "konto": "Prywatne",                       // domyślne konto (etykieta z ustawień wtyczki) dla tej marki
//       "katalog": "folder/z/szablonem",           // względem głównego folderu vaulta albo ścieżka bezwzględna
//       "obrazki": [ { "cid": "logo", "plik": "zasoby/logo.png", "typ": "image/png" } ],   // cid używany w szablon.html jako src="cid:logo"
//       "podpis": "Imię Nazwisko\nStanowisko\ntelefon\nstrona",                             // wersja tekstowa podpisu
//       "nadawca": "Imię Nazwisko"                 // nazwa w polu Od
//     }
//   }
// W szablon.html wolno użyć: {{TEMAT}}, {{ETYKIETA}}, {{TRESC}} oraz opcjonalny blok <!--PODS-->...{{PODSUMOWANIE}}...<!--/PODS-->.
const fs = require("fs");
const path = require("path");

const WIZ = path.join(__dirname, "..", "..", "..");   // główny folder vaulta (.obsidian/plugins/<id>/ -> trzy w górę)
const PLIK_MAREK = path.join(__dirname, "szablony.json");

function wczytajMarki() {
  let d;
  try { d = JSON.parse(fs.readFileSync(PLIK_MAREK, "utf8")); } catch { return {}; }
  const wynik = {};
  for (const [nazwa, m] of Object.entries(d || {})) {
    wynik[nazwa] = m.katalog ? Object.assign({}, m, { katalog: path.isAbsolute(m.katalog) ? m.katalog : path.join(WIZ, m.katalog) }) : Object.assign({}, m);
  }
  return wynik;
}

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const b64 = (buf) => Buffer.from(buf).toString("base64").replace(/(.{76})/g, "$1\r\n");
const b64url = (buf) => Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const naglowekTekst = (t) => (/^[ -~]*$/.test(t) ? t : "=?UTF-8?B?" + Buffer.from(t, "utf8").toString("base64") + "?=");

function marka(nazwa) {
  if (nazwa && typeof nazwa === "object") return nazwa;   // gotowy opis marki (np. do testów)
  const wszystkie = wczytajMarki();
  const nazwy = Object.keys(wszystkie);
  if (!nazwy.length) throw new Error("Brak szablonów. Utwórz plik szablony.json obok szablon.js (wzór w folderze przyklad/).");
  const klucz = nazwa || (nazwy.length === 1 ? nazwy[0] : null);
  if (!klucz) throw new Error("Podaj --marka. Dostępne: " + nazwy.join(", "));
  const m = wszystkie[klucz];
  if (!m) throw new Error("Nieznana marka '" + nazwa + "'. Dostępne: " + nazwy.join(", "));
  return m;
}

// Marka domyślna dla konta (po etykiecie konta), albo null gdy żadna nie jest do niego przypisana
function markaDlaKonta(etykieta) {
  const wszystkie = wczytajMarki();
  const trafione = Object.keys(wszystkie).filter((n) => wszystkie[n].konto === etykieta);
  return trafione.length === 1 ? trafione[0] : null;
}

function nazwyMarek() { return Object.keys(wczytajMarki()); }

// Zwykły tekst (akapity po pustej linii) na akapity HTML. Gdy treść już zaczyna się od znacznika, zostaje bez zmian.
function trescNaHtml(tresc) {
  if (/^\s*</.test(tresc)) return tresc;
  return String(tresc).split(/\r?\n\s*\r?\n/).map((a) => a.trim()).filter(Boolean)
    .map((a) => '<p style="margin:0 0 16px 0;">' + esc(a).replace(/\r?\n/g, "<br>") + "</p>").join("\n");
}

// ---------- Szablony ogólne (styl + kolor + profil), dla każdego użytkownika ----------
// Marka w szablony.json: { "styl": "klasyczny", "kolor": "granat", "profil": { imie, stanowisko, firma, telefon, email, www },
//   "logo": "sciezka/logo.png", "foto": "sciezka/foto.jpg", "konto": "Prywatne" }   (logo i foto opcjonalne; bez nich bloki znikają)
const OGOLNE = path.join(__dirname, "szablony-ogolne");
const STYLE = ["klasyczny", "nowoczesny", "minimalistyczny", "elegancki", "kolorowy"];

function kolory() { return JSON.parse(fs.readFileSync(path.join(OGOLNE, "kolory.json"), "utf8")); }
function plikObrazu(p) { return path.isAbsolute(p) ? p : path.join(WIZ, p); }
const typObrazu = (p) => ({ ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" }[path.extname(p).toLowerCase()] || "image/png");

// Lista obrazków wbudowanych (cid) dla marki: { cid, typ, sciezka }
function obrazkiMarki(m, lekki) {
  if (lekki) return [];
  if (!m.styl) return (m.obrazki || []).map((o) => ({ cid: o.cid, typ: o.typ, sciezka: path.join(m.katalog, o.plik) }));
  const lista = [];
  if (m.logo) lista.push({ cid: "logo", typ: typObrazu(m.logo), sciezka: plikObrazu(m.logo) });
  if (m.foto) lista.push({ cid: "foto", typ: typObrazu(m.foto), sciezka: plikObrazu(m.foto) });
  for (const k of ["ic-tel", "ic-mail", "ic-www"]) lista.push({ cid: k, typ: "image/png", sciezka: path.join(OGOLNE, "ikony", m.kolor || "granat", k + ".png") });
  return lista;
}

function blok(s, nazwa, pokaz) {
  return s.replace(new RegExp("<!--" + nazwa + "-->([\\s\\S]*?)<!--/" + nazwa + "-->", "g"), pokaz ? "$1" : "");
}

function podpisOgolny(m) {
  const p = m.profil || {};
  return [p.imie, p.stanowisko, p.firma, p.telefon, p.email, p.www].filter(Boolean).join("\n");
}

function htmlOgolny(m, { temat, etykieta, tresc, podsumowanie }) {
  if (!STYLE.includes(m.styl)) throw new Error("Nieznany styl '" + m.styl + "'. Dostępne: " + STYLE.join(", "));
  const kol = kolory()[m.kolor || "granat"];
  if (!kol) throw new Error("Nieznany kolor '" + m.kolor + "'. Dostępne: " + Object.keys(kolory()).join(", "));
  let s = fs.readFileSync(path.join(OGOLNE, "style", m.styl + ".html"), "utf8");
  const p = m.profil || {};
  const www = String(p.www || "").replace(/^https?:\/\//i, "").replace(/\/$/, "");
  const wartosci = {
    KOLOR: kol.kolor, KOLOR2: kol.kolor2, TLO: kol.tlo,
    IMIE: esc(p.imie || ""), STANOWISKO: esc(p.stanowisko || ""), FIRMA: esc(p.firma || ""),
    TELEFON: esc(p.telefon || ""), TELURL: String(p.telefon || "").replace(/[^+\d]/g, ""),
    EMAIL: esc(p.email || ""), WWW: esc(www), WWWURL: www ? "https://" + www.replace(/"/g, "") : "",
  };
  const pokaz = {
    LOGO: !!m.logo, NOLOGO: !m.logo, FOTO: !!m.foto, STANOWISKO: !!p.stanowisko, FIRMA: !!p.firma,
    TELEFON: !!p.telefon, EMAIL: !!p.email, WWW: !!www, ETYKIETA: !!etykieta, PODS: !!podsumowanie,
  };
  for (const [n, v] of Object.entries(pokaz)) s = blok(s, n, v);
  s = s.replace(/\{\{PODSUMOWANIE\}\}/g, () => esc(podsumowanie || "")).replace(/\{\{ETYKIETA\}\}/g, () => esc(etykieta || ""));
  s = s.replace(/\{\{TEMAT\}\}/g, () => esc(temat || "")).replace("{{TRESC}}", () => trescNaHtml(tresc || ""));
  return s.replace(/\{\{([A-Z0-9]+)\}\}/g, (w, k) => (k in wartosci ? wartosci[k] : w));
}

// Podgląd: zapisuje HTML z przykładowymi danymi (obrazki wbudowane jako data URI) i zwraca ścieżkę pliku.
function podglad({ styl, kolor, profil, logo, foto, temat, etykieta, tresc, podsumowanie, plik }) {
  const przyklad = path.join(OGOLNE, "przyklad");
  const m = {
    styl: styl || "klasyczny", kolor: kolor || "granat",
    profil: profil || { imie: "Anna Nowak", stanowisko: "Dyrektor sprzedaży", firma: "Przykładowa Firma", telefon: "+48 600 100 200", email: "anna@przyklad.pl", www: "przyklad.pl" },
    logo: logo === undefined ? path.join(przyklad, "logo.png") : logo, foto: foto === undefined ? path.join(przyklad, "foto.jpg") : foto,
  };
  let s = htmlOgolny(m, {
    temat: temat || "Propozycja terminu spotkania", etykieta: etykieta === undefined ? "Oferta" : etykieta,
    tresc: tresc || "Dzień dobry,\n\ndziękuję za rozmowę. W załączeniu przesyłam ofertę, o której mówiliśmy. Jeśli coś wymaga doprecyzowania, odpowiem od ręki.\n\nProponuję spotkanie w czwartek o 10:00, w naszym biurze.",
    podsumowanie: podsumowanie === undefined ? "Spotkanie w czwartek o 10:00, oferta w załączniku." : podsumowanie,
  });
  for (const o of obrazkiMarki(m)) s = s.split("cid:" + o.cid + '"').join("data:" + o.typ + ";base64," + fs.readFileSync(o.sciezka).toString("base64") + '"');
  const wyj = plik || path.join(require("os").tmpdir(), "poczta-gmail-podglad", m.styl + "-" + m.kolor + ".html");
  fs.mkdirSync(path.dirname(wyj), { recursive: true });
  fs.writeFileSync(wyj, s, "utf8");
  return wyj;
}

// Strona przeglądowa: wszystkie style w wybranym kolorze (każdy w ramce) plus paleta kolorów do kliknięcia.
function przeglad(kolor) {
  const kat = path.join(require("os").tmpdir(), "poczta-gmail-podglad");
  const k = kolor || "granat";
  const karty = STYLE.map((st) => {
    const f = podglad({ styl: st, kolor: k });
    return '<section><h2>' + st + '</h2><iframe src="file:///' + f.split(String.fromCharCode(92)).join("/") + '"></iframe></section>';
  }).join("\n");
  const paleta = Object.entries(kolory()).map(([n, c]) => '<span style="display:inline-block;margin:0 10px 0 0;font:14px Arial"><i style="display:inline-block;width:14px;height:14px;border-radius:7px;background:' + c.kolor + ';vertical-align:-2px;margin-right:6px"></i>' + n + "</span>").join("");
  const wyj = path.join(kat, "przeglad.html");
  fs.writeFileSync(wyj, '<!DOCTYPE html><meta charset="utf-8"><title>Szablony maili</title><body style="margin:0;background:#ddd;font-family:Arial"><div style="padding:16px 24px">Kolor podglądu: <b>' + k + "</b> &nbsp; Dostępne: " + paleta + '</div><div style="display:flex;flex-wrap:wrap;gap:20px;padding:0 24px 30px">' + karty.replace(/<section>/g, '<section style="width:690px">').replace(/<h2>/g, '<h2 style="font:bold 16px Arial;margin:0 0 8px">').replace(/<iframe /g, '<iframe style="width:690px;height:900px;border:1px solid #bbb;background:#fff" ') + "</div>", "utf8");
  return wyj;
}


// ---------- Tryb prosty ("lekki"): wygląda jak zwykły, osobisty mail, bez grafik i kafelków ----------
// Skrzynki (Gmail: zakładka Oferty, WP Poczta: folder Oferty) sortują maile m.in. po reklamowym wyglądzie: banery, dużo obrazków,
// kafelki z linkami, stopki z logo. Prosty mail z samym tekstem i podpisem tekstowym częściej trafia do zwykłej skrzynki.
// Gwarancji nie ma, bo decyduje też filtr odbiorcy i jego historia (odpowiedź albo dodanie nadawcy do kontaktów pomaga najbardziej).
function liniePodpisu(m) {
  if (m.podpis) return String(m.podpis).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (m.styl) { const p = m.profil || {}; return [p.imie, [p.stanowisko, p.firma].filter(Boolean).join(", "), p.telefon, p.email, p.www].filter(Boolean); }
  return [];
}
function linkujLinie(l) {
  const t = esc(l);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l)) return '<a href="mailto:' + t + '" style="color:#1a0dab;text-decoration:none;">' + t + "</a>";
  if (/^(\+?\d[\d\s-]{6,})$/.test(l)) return '<a href="tel:' + l.replace(/[^+\d]/g, "") + '" style="color:#222;text-decoration:none;">' + t + "</a>";
  return t.replace(/((?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s|]*)?)/gi, (w) => '<a href="' + (/^https?:/i.test(w) ? "" : "https://") + w + '" style="color:#1a0dab;text-decoration:none;">' + w + "</a>");
}
function htmlLekki(m, { tresc, podsumowanie }) {
  const linie = liniePodpisu(m);
  const podpis = linie.length ? '<div style="margin-top:22px;color:#444;"><div style="font-weight:bold;color:#222;">' + linkujLinie(linie[0]) + "</div>" + linie.slice(1).map((l) => "<div>" + linkujLinie(l) + "</div>").join("") + "</div>" : "";
  const pods = podsumowanie ? '<p style="margin:0 0 14px 0;">' + esc(podsumowanie) + "</p>" : "";
  return '<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"></head><body><div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#222;">' + trescNaHtml(tresc || "").split("margin:0 0 16px 0;").join("margin:0 0 14px 0;") + pods + podpis + "</div></body></html>";
}

function html({ marka: nazwa, temat, etykieta, tresc, podsumowanie, lekki }) {
  const m = marka(nazwa);
  if (lekki) return htmlLekki(m, { tresc, podsumowanie });
  if (m.styl) return htmlOgolny(m, { temat, etykieta, tresc, podsumowanie });
  let s =fs.readFileSync(path.join(m.katalog, "szablon.html"), "utf8");
  // opcjonalny blok podsumowania: bez treści znika razem z ramką
  if (podsumowanie) s = s.replace("{{PODSUMOWANIE}}", esc(podsumowanie)).replace("<!--PODS-->", "").replace("<!--/PODS-->", "");
  else s = s.replace(/<!--PODS-->[\s\S]*?<!--\/PODS-->/, "");
  return s.replace(/\{\{TEMAT\}\}/g, esc(temat || "")).replace(/\{\{ETYKIETA\}\}/g, esc(etykieta || "")).replace("{{TRESC}}", trescNaHtml(tresc || ""));
}


// HTML maila do podglądu w oknie (obrazki cid zamienione na data URI). Przyjmuje te same opcje co html().
function podgladHtml(opcje) {
  const m = marka(opcje.marka);
  let s = html(opcje);
  for (const o of obrazkiMarki(m, opcje.lekki)) { try { s = s.split("cid:" + o.cid + '"').join("data:" + o.typ + ";base64," + fs.readFileSync(o.sciezka).toString("base64") + '"'); } catch { /* brak pliku obrazka */ } }
  return s;
}

// Zwraca surową wiadomość (base64url) gotową dla Gmail API.
function zbuduj({ marka: nazwa, od, odNazwa, do: adresat, dw, temat, etykieta, tresc, podsumowanie, zalaczniki, lekki }) {
  const m = marka(nazwa);
  const gr = "pg" + Date.now().toString(36);
  const tekst = String(tresc || "").replace(/<[^>]+>/g, "") + (podsumowanie ? "\n\nPodsumowanie: " + podsumowanie : "") + "\n\n" + (m.podpis || (m.styl ? podpisOgolny(m) : "")) + "\n";
  const czesci = [];
  czesci.push("--" + gr + "-alt\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" + b64(Buffer.from(tekst, "utf8")));
  let rel = "--" + gr + "-rel\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" + b64(Buffer.from(html({ marka: nazwa, temat, etykieta, tresc, podsumowanie, lekki }), "utf8")) + "\r\n";
  for (const o of obrazkiMarki(m, lekki)) {
    const nazwaPliku = o.cid + path.extname(o.sciezka);
    rel += "--" + gr + "-rel\r\nContent-Type: " + o.typ + '; name="' + nazwaPliku + '"\r\nContent-Transfer-Encoding: base64\r\nContent-ID: <' + o.cid + '>\r\nContent-Disposition: inline; filename="' + nazwaPliku + '"\r\n\r\n' + b64(fs.readFileSync(o.sciezka)) + "\r\n";
  }
  rel += "--" + gr + "-rel--";
  czesci.push("--" + gr + "-alt\r\nContent-Type: multipart/related; boundary=\"" + gr + "-rel\"\r\n\r\n" + rel);
  const nag = [
    "From: " + naglowekTekst(odNazwa || m.nadawca || "") + " <" + od + ">",
    "To: " + adresat,
  ].concat(dw ? ["Cc: " + dw] : []).concat([
    "Subject: " + naglowekTekst(temat || ""),
    "MIME-Version: 1.0",
  ]);
  const alt = czesci.join("\r\n") + "\r\n--" + gr + "-alt--";
  if (zalaczniki && zalaczniki.length) {
    const g = require("./gmail.js");
    const zew = gr + "-mix";
    nag.push('Content-Type: multipart/mixed; boundary="' + zew + '"');
    return b64url(Buffer.from(nag.join("\r\n") + "\r\n\r\n--" + zew + '\r\nContent-Type: multipart/alternative; boundary="' + gr + '-alt"\r\n\r\n' + alt + "\r\n" + g.czesciZalacznikow(zew, zalaczniki) + "--" + zew + "--", "utf8"));
  }
  nag.push('Content-Type: multipart/alternative; boundary="' + gr + '-alt"');
  return b64url(Buffer.from(nag.join("\r\n") + "\r\n\r\n" + alt, "utf8"));
}

// Zakłada szkic w Gmailu (folder Robocze). Zwraca odpowiedź API (id szkicu i wiadomości).
async function szkic(konto, opcje) {
  const raw = zbuduj(Object.assign({ od: konto.opis.email }, opcje));
  return konto.api("drafts", { metoda: "POST", cialo: { message: { raw } } });
}

// Wysyła od razu (wywoływać dopiero po wyraźnym "tak" użytkownika).
async function wyslij(konto, opcje) {
  const raw = zbuduj(Object.assign({ od: konto.opis.email }, opcje));
  return konto.api("messages/send", { metoda: "POST", cialo: { raw } });
}

module.exports = { podgladHtml, zbuduj, szkic, wyslij, html, markaDlaKonta, nazwyMarek, wczytajMarki, podglad, przeglad, kolory, STYLE };
