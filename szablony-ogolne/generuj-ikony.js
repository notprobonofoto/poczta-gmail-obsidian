// Generuje ikony telefon/e-mail/www (PNG 96x96, przezroczyste) w kolorze każdej pozycji z kolory.json.
// Użycie: node generuj-ikony.js  (wymaga Chrome/Edge i Pythona z Pillow). Ikony: Feather (MIT).
const fs = require("fs"), path = require("path"), os = require("os");
const { execFileSync } = require("child_process");
const kol = JSON.parse(fs.readFileSync(path.join(__dirname, "kolory.json"), "utf8"));
const nazwy = Object.keys(kol);
const IK = {
  "ic-tel": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  "ic-mail": '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  "ic-www": '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
};
const klucze = Object.keys(IK);
let kom = "";
nazwy.forEach((n, r) => klucze.forEach((k, c) => {
  kom += '<svg style="position:absolute;left:' + c * 96 + "px;top:" + r * 96 + 'px" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="' + kol[n].kolor + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IK[k] + "</svg>";
}));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ikony-"));
const html = path.join(tmp, "i.html"), png = path.join(tmp, "i.png");
fs.writeFileSync(html, '<!DOCTYPE html><html><body style="margin:0;background:transparent">' + kom + "</body></html>");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
if (!chrome) { console.error("Brak Chrome/Edge."); process.exit(1); }
execFileSync(chrome, ["--headless=new", "--disable-gpu", "--default-background-color=00000000", "--hide-scrollbars", "--window-size=" + klucze.length * 96 + "," + nazwy.length * 96, "--screenshot=" + png, "file:///" + html.split(String.fromCharCode(92)).join("/")]);
const py = path.join(tmp, "k.py");
fs.writeFileSync(py, 'from PIL import Image\nim=Image.open(r"' + png + '").convert("RGBA")\nimport os\nnazwy=' + JSON.stringify(nazwy) + "\nk=" + JSON.stringify(klucze) + '\nfor r,n in enumerate(nazwy):\n  d=os.path.join(r"' + path.join(__dirname, "ikony") + '",n); os.makedirs(d,exist_ok=True)\n  for c,x in enumerate(k):\n    im.crop((c*96,r*96,c*96+96,r*96+96)).save(os.path.join(d,x+".png"))\n');
execFileSync("python", [py]);
console.log("Ikony gotowe: " + path.join(__dirname, "ikony"));
