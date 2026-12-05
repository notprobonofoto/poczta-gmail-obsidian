// Buduje dodatki.json (pliki pomocnicze wtyczki w base64) do wydania na GitHubie.
// Użycie: node zbuduj-wydanie.js   (z folderu repo)  ->  zapisuje dodatki.json obok
const fs = require("fs"), path = require("path");
const kat = __dirname;
const wynik = {};
const dodaj = (rel) => { wynik[rel.split(path.sep).join("/")] = fs.readFileSync(path.join(kat, rel)).toString("base64"); };
["gmail.js", "cli.js", "szablon.js"].forEach(dodaj);
(function chodz(rel) {
  for (const n of fs.readdirSync(path.join(kat, rel), { withFileTypes: true })) {
    const r = path.join(rel, n.name);
    if (n.isDirectory()) chodz(r); else if (!/\.bak/.test(n.name)) dodaj(r);
  }
})("szablony-ogolne");
fs.writeFileSync(path.join(kat, "dodatki.json"), JSON.stringify(wynik));
console.log("dodatki.json:", Object.keys(wynik).length, "plików,", Math.round(fs.statSync(path.join(kat, "dodatki.json")).size / 1024), "KB");
