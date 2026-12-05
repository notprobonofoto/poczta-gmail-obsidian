// Rdzeń wtyczki Poczta: klient Gmail API (OAuth z PKCE, pętla loopback), bez zależności od Obsidiana.
// Konfiguracja i tokeny leżą POZA vaultem: ~/.claude/poczta-gmail.json (vault idzie na GitHuba).
const https = require("https");
const http = require("http");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const SCOPE = "https://www.googleapis.com/auth/gmail.modify https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.settings.basic";
const PLIK_KONFIG = path.join(os.homedir(), ".claude", "poczta-gmail.json");

function wczytajKonfig() {
  try { return JSON.parse(fs.readFileSync(PLIK_KONFIG, "utf8")); } catch { return { clientId: "", clientSecret: "", konta: [] }; }
}
function zapiszKonfig(k) {
  fs.mkdirSync(path.dirname(PLIK_KONFIG), { recursive: true });
  fs.writeFileSync(PLIK_KONFIG, JSON.stringify(k, null, 2));
}

function zadanie(url, { metoda = "GET", naglowki = {}, tresc = null } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: metoda, headers: naglowki }, (res) => {
      const kawalki = [];
      res.on("data", (c) => kawalki.push(c));
      res.on("end", () => {
        const txt = Buffer.concat(kawalki).toString("utf8");
        let json = null;
        try { json = txt ? JSON.parse(txt) : null; } catch { /* nie json */ }
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(json);
        else {
          const e = new Error((json && json.error && (json.error.message || json.error_description || json.error)) || "HTTP " + res.statusCode);
          e.status = res.statusCode; e.dane = json; reject(e);
        }
      });
    });
    req.on("error", reject);
    req.setTimeout(30000, () => req.destroy(new Error("Przekroczono czas odpowiedzi")));
    if (tresc) req.write(tresc);
    req.end();
  });
}

const b64url = (b) => b.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function dekoduj(dane) {
  if (!dane) return "";
  return Buffer.from(dane.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

// Logowanie: otwiera przeglądarkę, czeka na przekierowanie na 127.0.0.1, wymienia kod na tokeny.
function zaloguj({ clientId, clientSecret, loginHint, otworz }) {
  return new Promise((resolve, reject) => {
    const weryfikator = b64url(crypto.randomBytes(32));
    const wyzwanie = b64url(crypto.createHash("sha256").update(weryfikator).digest());
    const stan = b64url(crypto.randomBytes(12));
    let zakonczone = false;
    const serwer = http.createServer(async (req, res) => {
      const u = new URL(req.url, "http://127.0.0.1");
      if (u.pathname !== "/") { res.writeHead(404); res.end(); return; }
      const kod = u.searchParams.get("code");
      const blad = u.searchParams.get("error");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      if (!kod || u.searchParams.get("state") !== stan) {
        res.end("<meta charset=utf-8><body style='font-family:sans-serif;padding:40px'><h2>Logowanie nie powiodło się</h2><p>" + (blad || "brak kodu") + "</p>");
        koniec(new Error(blad || "Brak kodu autoryzacji"));
        return;
      }
      res.end("<meta charset=utf-8><body style='font-family:sans-serif;padding:40px'><h2>Gotowe</h2><p>Konto połączone z Obsidianem. Możesz zamknąć tę kartę.</p>");
      try {
        const port = serwer.address().port;
        const tok = await zadanie("https://oauth2.googleapis.com/token", {
          metoda: "POST",
          naglowki: { "Content-Type": "application/x-www-form-urlencoded" },
          tresc: new URLSearchParams({
            code: kod, client_id: clientId, client_secret: clientSecret || "",
            redirect_uri: "http://127.0.0.1:" + port, grant_type: "authorization_code", code_verifier: weryfikator,
          }).toString(),
        });
        koniec(null, tok);
      } catch (e) { koniec(e); }
    });
    const timer = setTimeout(() => koniec(new Error("Minął czas na logowanie (5 minut)")), 5 * 60 * 1000);
    function koniec(err, tok) {
      if (zakonczone) return;
      zakonczone = true; clearTimeout(timer);
      try { serwer.close(); } catch { /* koniec */ }
      if (err) reject(err); else resolve(tok);
    }
    serwer.listen(0, "127.0.0.1", () => {
      const port = serwer.address().port;
      const p = new URLSearchParams({
        client_id: clientId, redirect_uri: "http://127.0.0.1:" + port, response_type: "code", scope: SCOPE,
        code_challenge: wyzwanie, code_challenge_method: "S256", access_type: "offline", prompt: "consent", state: stan,
      });
      if (loginHint) p.set("login_hint", loginHint);
      otworz("https://accounts.google.com/o/oauth2/v2/auth?" + p.toString());
    });
  });
}

// Jedno konto Gmail: token dostępu odświeżany automatycznie, cache metadanych wiadomości.
class Konto {
  constructor(opis, konfig, zapisz) {
    this.opis = opis; // { id, etykieta, email, refresh }
    this.konfig = konfig; // { clientId, clientSecret }
    this.zapisz = zapisz;
    this.access = null; this.wygasa = 0;
    this.wiad = new Map(); // id -> metadane
    this.kolejnosc = []; // id w kolejności od najnowszych
    this.nastepna = null;
    this.nieprzeczytane = 0;
    this.blad = null;
  }
  get id() { return this.opis.id; }

  async token() {
    if (this.access && Date.now() < this.wygasa - 60000) return this.access;
    try {
      const t = await zadanie("https://oauth2.googleapis.com/token", {
        metoda: "POST",
        naglowki: { "Content-Type": "application/x-www-form-urlencoded" },
        tresc: new URLSearchParams({
          client_id: this.konfig.clientId, client_secret: this.konfig.clientSecret || "",
          refresh_token: this.opis.refresh, grant_type: "refresh_token",
        }).toString(),
      });
      this.access = t.access_token; this.wygasa = Date.now() + (t.expires_in || 3600) * 1000;
      return this.access;
    } catch (e) {
      if (e.status === 400 || e.status === 401) e.potrzebneLogowanie = true;
      throw e;
    }
  }

  async api(sciezka, { metoda = "GET", cialo = null } = {}) {
    const tok = await this.token();
    const naglowki = { Authorization: "Bearer " + tok };
    let tresc = null;
    if (cialo) { tresc = JSON.stringify(cialo); naglowki["Content-Type"] = "application/json"; }
    return zadanie("https://gmail.googleapis.com/gmail/v1/users/me/" + sciezka, { metoda, naglowki, tresc });
  }

  static metadane(m) {
    const h = {};
    for (const x of (m.payload && m.payload.headers) || []) h[x.name.toLowerCase()] = x.value;
    const etykiety = m.labelIds || [];
    return {
      id: m.id, watek: m.threadId, data: Number(m.internalDate) || 0,
      od: h.from || "", do: h.to || "", temat: h.subject || "(bez tematu)", fragment: m.snippet || "",
      nieprzeczytane: etykiety.includes("UNREAD"), etykiety,
    };
  }

  // Lista skrzynki odbiorczej (albo wyszukiwania). W skrzynce dociąga osobno nieprzeczytane (do 100), żeby zawsze były na górze,
  // także gdy leżą głębiej niż ostatnie 40 maili. Metadane pobiera tylko dla brakujących wiadomości.
  async odswiez({ zapytanie = "", etykieta = "INBOX", wiecej = false, ile = 40 } = {}) {
    const lista = async (extraQ, token, max) => {
      const q = new URLSearchParams({ maxResults: String(max) });
      if (etykieta) q.append("labelIds", etykieta);
      const qq = [zapytanie, extraQ].filter(Boolean).join(" ");
      if (qq) q.set("q", qq);
      if (token) q.set("pageToken", token);
      return this.api("messages?" + q.toString());
    };
    const trybSkrzynki = !zapytanie && etykieta === "INBOX";
    const glowna = await lista("", wiecej ? this.nastepna : null, ile);
    this.nastepna = glowna.nextPageToken || null;
    const idsGlowne = (glowna.messages || []).map((m) => m.id);
    let idsNowe = null;
    if (trybSkrzynki) {
      const n = await lista("is:unread", wiecej ? this.nastepnaN : null, 100);
      this.nastepnaN = n.nextPageToken || null;
      idsNowe = (n.messages || []).map((m) => m.id);
    }
    const ids = Array.from(new Set(idsGlowne.concat(idsNowe || [])));
    const brak = ids.filter((id) => !this.wiad.has(id));
    await rownolegle(brak, 8, async (id) => {
      try {
        const m = await this.api("messages/" + id + "?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject");
        this.wiad.set(id, Konto.metadane(m));
      } catch (e) { if (e.status !== 404) throw e; }
    });
    if (idsNowe) {
      // flagi bez dodatkowych zapytań: co jest na liście nieprzeczytanych, jest nieprzeczytane; reszta nowszych 40 jest przeczytana
      const nowe = new Set(idsNowe);
      for (const id of ids) { const w = this.wiad.get(id); if (w) { w.nieprzeczytane = nowe.has(id); w.etykiety = (w.etykiety || []).filter((e) => e !== "UNREAD").concat(nowe.has(id) ? ["UNREAD"] : []); } }
    } else {
      const znane = ids.filter((id) => this.wiad.has(id) && !brak.includes(id));
      if (znane.length) await this.odswiezFlagi(znane);
    }
    const wszystkie = ids.filter((id) => this.wiad.has(id));
    this.kolejnosc = wiecej ? Array.from(new Set(this.kolejnosc.concat(wszystkie))) : wszystkie;
    this.blad = null;
    return this.kolejnosc.map((id) => this.wiad.get(id));
  }

  async odswiezFlagi(ids) {
    await rownolegle(ids, 8, async (id) => {
      try {
        const m = await this.api("messages/" + id + "?format=minimal");
        const w = this.wiad.get(id);
        if (w) { w.etykiety = m.labelIds || []; w.nieprzeczytane = w.etykiety.includes("UNREAD"); }
      } catch (e) { if (e.status === 404) this.wiad.delete(id); }
    });
  }

  async licznik() {
    const e = await this.api("labels/INBOX");
    this.nieprzeczytane = e.messagesUnread || 0;
    return this.nieprzeczytane;
  }

  async profil() { return this.api("profile"); }

  async pelna(id) {
    const m = await this.api("messages/" + id + "?format=full");
    const naglowki = {};
    for (const x of (m.payload && m.payload.headers) || []) naglowki[x.name.toLowerCase()] = x.value;
    let html = "", tekst = ""; const zalaczniki = []; const wbudowane = {};
    (function przejdz(c) {
      if (!c) return;
      const cidNag = (c.headers || []).find((x) => String(x.name).toLowerCase() === "content-id");
      if (cidNag && c.body && (c.body.attachmentId || c.body.data)) wbudowane[cidNag.value.replace(/^<|>$/g, "").trim().toLowerCase()] = { typ: c.mimeType, id: c.body.attachmentId || null, dane: c.body.data || null };
      const dyspozycja = (c.headers || []).find((x) => String(x.name).toLowerCase() === "content-disposition");
      const wbudowany = !!cidNag && !(dyspozycja && /attachment/i.test(dyspozycja.value));   // logo i obrazki z treści nie są załącznikami
      if (c.filename && c.body && c.body.attachmentId && !wbudowany) zalaczniki.push({ nazwa: c.filename, rozmiar: c.body.size, typ: c.mimeType, id: c.body.attachmentId });
      if (c.mimeType === "text/html" && c.body && c.body.data && !c.filename) html += dekoduj(c.body.data);
      else if (c.mimeType === "text/plain" && c.body && c.body.data && !c.filename) tekst += dekoduj(c.body.data);
      (c.parts || []).forEach(przejdz);
    })(m.payload);
    return { id, naglowki, html, tekst, zalaczniki, wbudowane, etykiety: m.labelIds || [], meta: Konto.metadane(m) };
  }

  _lokalnie(ids, f) { for (const id of ids) { const w = this.wiad.get(id); if (w) f(w); } }

  async doKosza(ids) {
    await this.api("messages/batchModify", { metoda: "POST", cialo: { ids, addLabelIds: ["TRASH"], removeLabelIds: ["INBOX"] } });
    this.kolejnosc = this.kolejnosc.filter((id) => !ids.includes(id));
  }
  async zKosza(ids) {
    await this.api("messages/batchModify", { metoda: "POST", cialo: { ids, addLabelIds: ["INBOX"], removeLabelIds: ["TRASH"] } });
  }
  async oznaczPrzeczytane(ids, przeczytane = true) {
    await this.api("messages/batchModify", { metoda: "POST", cialo: { ids, [przeczytane ? "removeLabelIds" : "addLabelIds"]: ["UNREAD"] } });
    this._lokalnie(ids, (w) => { w.nieprzeczytane = !przeczytane; });
  }
  // Wysyłka maila (wymaga zakresu gmail.send). odp = { watek, messageId, referencje } przy odpowiedzi w wątku.
  // zalaczniki: [{ nazwa, typ, dane: Buffer }] (opcjonalnie). Z załącznikami wiadomość idzie jako multipart/mixed.
  async wyslij({ do: adresat, temat, tresc, dw, odp, zalaczniki }) {
    const koduj = (t) => (/^[ -~]*$/.test(t) ? t : "=?UTF-8?B?" + Buffer.from(t, "utf8").toString("base64") + "?=");
    const naglowki = ["To: " + adresat];
    if (dw) naglowki.push("Cc: " + dw);
    naglowki.push("Subject: " + koduj(temat || ""), "MIME-Version: 1.0");
    if (odp && odp.messageId) { naglowki.push("In-Reply-To: " + odp.messageId); naglowki.push("References: " + (odp.referencje ? odp.referencje + " " : "") + odp.messageId); }
    let cialoMime;
    if (zalaczniki && zalaczniki.length) {
      const gr = "pgz" + Date.now().toString(36);
      naglowki.push('Content-Type: multipart/mixed; boundary="' + gr + '"');
      cialoMime = "--" + gr + "\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" + b64wiersze(Buffer.from(tresc || "", "utf8")) + "\r\n" + czesciZalacznikow(gr, zalaczniki) + "--" + gr + "--";
    } else {
      naglowki.push("Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64");
      cialoMime = Buffer.from(tresc || "", "utf8").toString("base64");
    }
    const raw = b64url(Buffer.from(naglowki.join("\r\n") + "\r\n\r\n" + cialoMime, "utf8"));
    const cialo = { raw };
    if (odp && odp.watek) cialo.threadId = odp.watek;
    return this.api("messages/send", { metoda: "POST", cialo });
  }

  // Czarna lista: kasuje do Kosza wszystko w skrzynce odbiorczej od nadawców z listy.
  async czarnaLista(wzorce) {
    let razem = 0;
    for (const w of wzorce) {
      const q = "from:" + (w.startsWith("@") ? w.slice(1) : w);   // wszystko od nadawcy, także starsze i zarchiwizowane (bez Kosza i Spamu)
      for (let strona = 0; strona < 10; strona++) {
        const lista = await this.api("messages?maxResults=100&q=" + encodeURIComponent(q));
        const ids = (lista.messages || []).map((m) => m.id);
        if (!ids.length) break;
        await this.doKosza(ids);
        for (const id of ids) this.wiad.delete(id);
        razem += ids.length;
        if (ids.length < 100) break;
      }
    }
    return razem;
  }

  // Ogólna zmiana etykiet z lokalną aktualizacją pamięci podręcznej.
  async etykiety(ids, dodaj, usun) {
    await this.api("messages/batchModify", { metoda: "POST", cialo: { ids, addLabelIds: dodaj, removeLabelIds: usun } });
    this._lokalnie(ids, (w) => {
      let e = (w.etykiety || []).filter((x) => !usun.includes(x));
      for (const d of dodaj) if (!e.includes(d)) e.push(d);
      w.etykiety = e; w.nieprzeczytane = e.includes("UNREAD");
    });
  }
  gwiazdka(ids, wlacz) { return wlacz ? this.etykiety(ids, ["STARRED"], []) : this.etykiety(ids, [], ["STARRED"]); }
  wazne(ids, wlacz) { return wlacz ? this.etykiety(ids, ["IMPORTANT"], []) : this.etykiety(ids, [], ["IMPORTANT"]); }
  async jakoSpam(ids) { await this.etykiety(ids, ["SPAM"], ["INBOX"]); this.kolejnosc = this.kolejnosc.filter((id) => !ids.includes(id)); }
  async przywroc(ids) { await this.etykiety(ids, ["INBOX"], ["TRASH", "SPAM"]); this.kolejnosc = this.kolejnosc.filter((id) => !ids.includes(id)); }

  // Odłożone: własna etykieta "Odłożone" (tworzona przy pierwszym użyciu); mail znika ze skrzynki, wraca jako nieprzeczytany.
  async etykietaOdlozone(utworz) {
    if (this.lidOdlozone) return this.lidOdlozone;
    const l = await this.api("labels");
    const jest = (l.labels || []).find((x) => x.name === "Odłożone");
    if (jest) { this.lidOdlozone = jest.id; return jest.id; }
    if (!utworz) return null;
    const n = await this.api("labels", { metoda: "POST", cialo: { name: "Odłożone", labelListVisibility: "labelShow", messageListVisibility: "show" } });
    this.lidOdlozone = n.id; return n.id;
  }
  async odloz(ids) {
    const lid = await this.etykietaOdlozone(true);
    await this.etykiety(ids, [lid], ["INBOX"]);
    this.kolejnosc = this.kolejnosc.filter((id) => !ids.includes(id));
  }
  async wrocOdlozone(ids) {
    const lid = await this.etykietaOdlozone(false);
    await this.etykiety(ids, ["INBOX", "UNREAD"], lid ? [lid] : []);
  }
  // Identyfikator etykiety Gmaila dla folderu z listy w interfejsie ("" = wszystkie, null = folder jeszcze nie istnieje).
  async lidFolderu(f) {
    if (f === "ALL") return "";
    if (f === "ODLOZONE") return this.etykietaOdlozone(false);
    return f;
  }

  async zalacznik(idWiadomosci, idZalacznika) {
    const a = await this.api("messages/" + idWiadomosci + "/attachments/" + idZalacznika);
    return Buffer.from((a.data || "").replace(/-/g, "+").replace(/_/g, "/"), "base64");
  }

  // Filtry po stronie Gmaila (czarna lista działa także przy zamkniętym Obsidianie). Wymaga zakresu gmail.settings.basic.
  async utworzFiltr(wzorzec) {
    try {
      const f = await this.api("settings/filters", { metoda: "POST", cialo: { criteria: { from: wzorzec }, action: { addLabelIds: ["TRASH"], removeLabelIds: ["INBOX", "UNREAD"] } } });
      return f.id;
    } catch (e) {
      if (e.status === 400 && /exist/i.test(e.message)) return "istnieje";
      throw e;
    }
  }
  async usunFiltr(id) {
    if (!id || id === "istnieje") return;
    try { await this.api("settings/filters/" + id, { metoda: "DELETE" }); } catch (e) { if (e.status !== 404) throw e; }
  }

  async archiwizuj(ids) {
    await this.api("messages/batchModify", { metoda: "POST", cialo: { ids, removeLabelIds: ["INBOX"] } });
    this.kolejnosc = this.kolejnosc.filter((id) => !ids.includes(id));
  }
}

async function rownolegle(lista, n, f) {
  let i = 0;
  const robotnicy = Array.from({ length: Math.min(n, lista.length) }, async () => {
    while (i < lista.length) { const x = lista[i++]; await f(x); }
  });
  await Promise.all(robotnicy);
}

function nadawca(od) {
  const m = /^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/.exec(od || "");
  if (m) return { nazwa: m[1].trim() || m[2], adres: m[2] };
  return { nazwa: od || "(nieznany)", adres: od || "" };
}

// Zakłada brakujące filtry Gmaila dla wpisów czarnej listy. Zwraca { zmieniono, bledy }.
async function zapewnijFiltry(konfig, konta) {
  let zmieniono = false; const bledy = [];
  for (const w of konfig.czarnaLista || []) {
    w.filtry = w.filtry || {};
    for (const k of konta) {
      if (w.konto && w.konto !== "wszystkie" && w.konto !== k.id) continue;
      if (w.filtry[k.id]) continue;
      try { w.filtry[k.id] = await k.utworzFiltr(w.wzorzec); zmieniono = true; }
      catch (e) { bledy.push(k.opis.etykieta + ": " + e.message); }
    }
  }
  return { zmieniono, bledy };
}
async function usunFiltryWpisu(wpis, konta) {
  for (const k of konta) { const id = wpis.filtry && wpis.filtry[k.id]; if (id) { try { await k.usunFiltr(id); } catch { /* ręcznie w Gmailu */ } } }
}

// Wypisanie z newslettera według nagłówków List-Unsubscribe. Zwraca { sposob: "jednym-kliknieciem" | "mail" | "strona", ... }.
async function wypiszZNewslettera(konto, naglowki) {
  const lu = naglowki["list-unsubscribe"] || "";
  const post = naglowki["list-unsubscribe-post"] || "";
  const adresy = []; const re = /<([^>]+)>/g; let m;
  while ((m = re.exec(lu))) adresy.push(m[1].trim());
  const https_ = adresy.find((u) => /^https:/i.test(u));
  const mailto = adresy.find((u) => /^mailto:/i.test(u));
  if (https_ && /one-click/i.test(post)) {
    const u = new URL(https_);
    const kod = await new Promise((resolve, reject) => {
      const req = https.request({ hostname: u.hostname, path: u.pathname + u.search, method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": 26 } }, (res) => { res.resume(); res.on("end", () => resolve(res.statusCode)); });
      req.on("error", reject); req.setTimeout(20000, () => req.destroy(new Error("Brak odpowiedzi serwera newslettera")));
      req.write("List-Unsubscribe=One-Click"); req.end();
    });
    if (kod < 400) return { sposob: "jednym-kliknieciem" };
  }
  if (mailto) {
    const mu = new URL(mailto);
    await konto.wyslij({ do: decodeURIComponent(mu.pathname), temat: mu.searchParams.get("subject") || "unsubscribe", tresc: mu.searchParams.get("body") || "unsubscribe" });
    return { sposob: "mail" };
  }
  if (https_) return { sposob: "strona", url: https_ };
  return null;
}

// Wzorzec czarnej listy: pełny adres albo domena z @ na początku. Zwraca wzorce dla danego konta.
function wzorceKonta(konfig, kontoId) {
  return (konfig.czarnaLista || []).filter((w) => !w.konto || w.konto === "wszystkie" || w.konto === kontoId).map((w) => w.wzorzec);
}
function normalizujWzorzec(t) {
  t = (t || "").trim().toLowerCase();
  const m = /<([^>]+)>/.exec(t); if (m) t = m[1].trim();
  return t;
}

// ----- załączniki (wspólne dla zwykłej wysyłki i szablonów) -----
function b64wiersze(buf) { return Buffer.from(buf).toString("base64").replace(/(.{76})/g, "$1\r\n"); }
const TYPY = { pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", txt: "text/plain", csv: "text/csv", zip: "application/zip", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", mp4: "video/mp4", mp3: "audio/mpeg" };
function nazwaMime(n) { return /^[ -~]*$/.test(n) ? n.replace(/["\\]/g, "_") : "=?UTF-8?B?" + Buffer.from(n, "utf8").toString("base64") + "?="; }
// Części MIME załączników dla danej granicy (każda kończy się CRLF); zamykającą granicę dopisuje wywołujący.
function czesciZalacznikow(gr, zalaczniki) {
  return zalaczniki.map((z) => "--" + gr + "\r\nContent-Type: " + (z.typ || "application/octet-stream") + '; name="' + nazwaMime(z.nazwa) + '"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="' + nazwaMime(z.nazwa) + '"\r\n\r\n' + b64wiersze(z.dane) + "\r\n").join("");
}
// Wczytuje pliki z dysku (CLI): ścieżki rozdzielone znakiem |
function zalacznikiZPlikow(lista) {
  const fs = require("fs"), path = require("path");
  return String(lista).split("|").map((s) => s.trim()).filter(Boolean).map((p) => {
    if (!fs.existsSync(p)) throw new Error("Nie ma pliku: " + p);
    const dane = fs.readFileSync(p); const ext = path.extname(p).slice(1).toLowerCase();
    return { nazwa: path.basename(p), typ: TYPY[ext] || "application/octet-stream", dane };
  });
}


// ---------- Książka adresowa ze skrzynki (podpowiedzi przy pisaniu maila) ----------
// Zbiera adresy z nagłówków From/To/Cc wiadomości wysłanych i odebranych (bez pobierania treści) i trzyma je w pliku poza vaultem.
const PLIK_ADRESOW = require("path").join(require("os").homedir(), ".claude", "poczta-gmail-adresy.json");
function wczytajAdresy() { try { return JSON.parse(require("fs").readFileSync(PLIK_ADRESOW, "utf8")); } catch { return {}; } }
function zapiszAdresy(baza) { try { require("fs").writeFileSync(PLIK_ADRESOW, JSON.stringify(baza)); } catch { /* dodatek, brak zapisu nie szkodzi */ } }

function odkodujNaglowek(t) {
  return String(t || "").replace(/=\?([^?]+)\?([bBqQ])\?([^?]*)\?=/g, (w, cs, kod, tekst) => {
    try {
      if (/^b$/i.test(kod)) return Buffer.from(tekst, "base64").toString("utf8");
      return Buffer.from(tekst.replace(/_/g, " ").replace(/=([0-9A-F]{2})/gi, (x, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8");
    } catch { return w; }
  });
}

// Lista adresów z nagłówka (Imię <adres>, "Nazwisko, Imię" <adres>, sam adres).
function adresyZNaglowka(h) {
  const wynik = [];
  const re = /(?:"([^"]*)"|([^<>,"]*?))\s*<([^<>\s]+@[^<>\s]+)>|([^\s,<>"]+@[^\s,<>"]+)/g;
  let m;
  while ((m = re.exec(String(h || "")))) {
    const adres = (m[3] || m[4] || "").toLowerCase();
    const nazwa = odkodujNaglowek((m[1] || m[2] || "").trim()).replace(/^['"]+|['"]+$/g, "").trim();
    if (adres) wynik.push({ adres, nazwa: nazwa && nazwa.toLowerCase() !== adres ? nazwa : "" });
  }
  return wynik;
}

// Skanuje wysłane i odebrane (najnowsze `limit` z każdej grupy przy pierwszym skanie, potem tylko nowe) i dopisuje do bazy.
// Zwraca liczbę przeczytanych wiadomości. W razie błędu API nic nie zapisuje (baza zostaje bez zmian).
async function skanujAdresy(konto, baza, { limit = 250, postep } = {}) {
  const stary = baza[konto.opis.id] || { po: 0, adresy: {} };
  const wpis = { po: stary.po || 0, adresy: JSON.parse(JSON.stringify(stary.adresy || {})) };
  const wlasny = String(konto.opis.email || "").toLowerCase();
  let przeczytane = 0, maxData = wpis.po;
  for (const [etykieta, wysylane] of [["SENT", true], ["INBOX", false]]) {
    const ids = []; let token = null;
    while (ids.length < limit) {
      const par = new URLSearchParams({ maxResults: String(Math.min(100, limit - ids.length)), labelIds: etykieta });
      if (wpis.po) par.set("q", "after:" + wpis.po);
      if (token) par.set("pageToken", token);
      const l = await konto.api("messages?" + par.toString());
      for (const m of l.messages || []) ids.push(m.id);
      token = l.nextPageToken;
      if (!token) break;
    }
    await rownolegle(ids, 4, async (id) => {
      let m;
      try { m = await konto.api("messages/" + id + "?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Cc"); }
      catch (e) { if (e.status === 404) return; throw e; }
      const h = {};
      for (const x of (m.payload && m.payload.headers) || []) h[x.name.toLowerCase()] = x.value;
      const t = Number(m.internalDate) || 0;
      if (Math.floor(t / 1000) > maxData) maxData = Math.floor(t / 1000);
      const lista = wysylane ? adresyZNaglowka(h.to).concat(adresyZNaglowka(h.cc)) : adresyZNaglowka(h.from);
      for (const a of lista) {
        if (a.adres === wlasny) continue;
        const e = wpis.adresy[a.adres] || (wpis.adresy[a.adres] = { n: "", w: 0, o: 0, t: 0 });
        if (a.nazwa && (!e.n || t >= e.t)) e.n = a.nazwa;
        if (wysylane) e.w++; else e.o++;
        if (t > e.t) e.t = t;
      }
      przeczytane++;
      if (postep) postep(przeczytane);
    });
  }
  wpis.po = maxData ? maxData + 1 : wpis.po;
  baza[konto.opis.id] = wpis;
  zapiszAdresy(baza);
  return przeczytane;
}

// Podpowiedzi dla wpisanego fragmentu: najpierw te, które zaczynają się od wpisanego tekstu (imię, nazwisko albo adres),
// potem zawierające go; w obrębie grup najczęściej używane (wysłane liczą się potrójnie) i najświeższe.
function szukajAdresow(baza, fragment, { preferuj, ile = 8 } = {}) {
  const f = String(fragment || "").trim().toLowerCase();
  if (!f) return [];
  const wszystkie = new Map();
  for (const [kid, wpis] of Object.entries(baza || {})) {
    for (const [adres, e] of Object.entries((wpis && wpis.adresy) || {})) {
      const x = wszystkie.get(adres) || { adres, nazwa: "", w: 0, o: 0, t: 0, konto: kid };
      if (e.n && (!x.nazwa || e.t >= x.t)) x.nazwa = e.n;
      x.w += e.w; x.o += e.o; if (e.t > x.t) x.t = e.t;
      if (kid === preferuj) x.konto = kid;
      wszystkie.set(adres, x);
    }
  }
  const wyniki = [];
  for (const x of wszystkie.values()) {
    const nazwa = x.nazwa.toLowerCase();
    const slowa = nazwa.split(/[\s,.;-]+/).filter(Boolean);
    const loc = x.adres.split("@")[0];
    let ranga = 0;
    if (nazwa.startsWith(f) || x.adres.startsWith(f) || slowa.some((s) => s.startsWith(f)) || loc.startsWith(f)) ranga = 2;
    else if (nazwa.includes(f) || x.adres.includes(f)) ranga = 1;
    if (!ranga) continue;
    const automat = /(^|[._-])(no-?reply|do-?not-?reply|mailer-daemon|notifications?|newsletter)([._-]|@)/.test(x.adres);
    const wynik = ranga * 1000 + Math.min(x.w * 3 + x.o, 400) + x.t / 1e13 - (automat && !x.w ? 600 : 0);
    wyniki.push(Object.assign({ wynik }, x));
  }
  wyniki.sort((a, b) => b.wynik - a.wynik);
  return wyniki.slice(0, ile);
}

module.exports = { wczytajAdresy, zapiszAdresy, skanujAdresy, szukajAdresow, adresyZNaglowka, PLIK_ADRESOW, czesciZalacznikow, zalacznikiZPlikow, b64wiersze, zapewnijFiltry, usunFiltryWpisu, wypiszZNewslettera, wzorceKonta, normalizujWzorzec, Konto, zaloguj, wczytajKonfig, zapiszKonfig, PLIK_KONFIG, nadawca, dekoduj, rownolegle, zadanie, SCOPE };
