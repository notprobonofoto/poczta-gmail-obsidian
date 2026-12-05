# Buduje instrukcja-poczta-gmail.pdf z instrukcja-tresc.md w stylu Code Mason (HTML + Chrome headless).
import base64, pathlib, subprocess, sys, markdown

kat = pathlib.Path(__file__).parent
LOGO_B = pathlib.Path(r"C:/Users/User/Downloads/Code_Mason_Grzegorz_Witt_transparent_white_logo.png")
LOGO_W = pathlib.Path(r"C:/Users/User/Downloads/Code_Mason_Grzegorz_Witt_transparent_black_logo.png")
WERSJA = sys.argv[1] if len(sys.argv) > 1 else "1.3.0"

def b64(p): return "data:image/png;base64," + base64.b64encode(p.read_bytes()).decode()

tresc = (kat / "instrukcja-tresc.md").read_text(encoding="utf8")
html_tresc = markdown.markdown(tresc, extensions=["tables", "sane_lists"])

css = """
@page { size: A4; margin: 18mm 16mm 20mm 16mm; }
@page :first { margin: 0; }
:root { --ink:#0d0d11; --blue:#2f7fd0; --sky:#8fc6f0; --pink:#e8365d; --mut:#5b6070; --line:#e3e6ee; }
* { box-sizing: border-box; }
body { font-family: 'Segoe UI', Arial, sans-serif; color: var(--ink); font-size: 10.5pt; line-height: 1.5; margin:0; }
.okladka { height: 297mm; width: 210mm; background: #0d0d11; color:#fff; position: relative; page-break-after: always; overflow: hidden; padding: 24mm 20mm; }
.okladka::before { content:""; position:absolute; right:-40mm; top:-30mm; width:130mm; height:130mm; background: linear-gradient(135deg, var(--blue), transparent 70%); opacity:.35; transform: rotate(18deg); }
.okladka::after { content:""; position:absolute; left:-30mm; bottom:-40mm; width:120mm; height:120mm; background: linear-gradient(315deg, var(--pink), transparent 70%); opacity:.35; transform: rotate(18deg); }
.okladka img.logo { width: 150mm; position: relative; z-index:2; }
.okladka .tytul { position:relative; z-index:2; margin-top: 55mm; font-family: Bahnschrift, 'Segoe UI', sans-serif; font-weight: 700; font-size: 40pt; line-height: 1.05; letter-spacing: .5px; text-transform: uppercase; }
.okladka .tytul span { color: var(--sky); }
.okladka .pod { position:relative; z-index:2; margin-top: 8mm; font-size: 14pt; color:#c9ceda; max-width: 135mm; }
.okladka .stopka { position:absolute; z-index:2; left:20mm; bottom:20mm; color:#9aa1b2; font-size: 10pt; }
.okladka .kreska { position:relative; z-index:2; width: 40mm; height: 3mm; background: var(--pink); margin-top: 10mm; }
h1,h2,h3 { font-family: Bahnschrift, 'Segoe UI', sans-serif; letter-spacing:.3px; }
h2 { font-size: 17pt; text-transform: uppercase; margin: 12mm 0 4mm; padding-bottom: 2mm; border-bottom: 3px solid var(--ink); position: relative; page-break-after: avoid; }
h2::after { content:""; position:absolute; left:0; bottom:-3px; width: 28mm; height:3px; background: var(--pink); }
h3 { font-size: 12.5pt; margin: 7mm 0 2mm; color: var(--blue); page-break-after: avoid; }
p { margin: 0 0 3mm; }
ul, ol { margin: 0 0 4mm; padding-left: 6mm; }
li { margin-bottom: 1.2mm; }
table { width:100%; border-collapse: collapse; margin: 2mm 0 5mm; font-size: 9.8pt; page-break-inside: auto; }
tr { page-break-inside: avoid; }
th { background: var(--ink); color:#fff; text-align:left; padding: 2mm 3mm; font-weight:600; }
td { padding: 2mm 3mm; border-bottom: 1px solid var(--line); vertical-align: top; }
tr:nth-child(even) td { background: #f6f8fc; }
td:first-child { font-weight: 600; width: 34%; }
code { font-family: Consolas, monospace; background:#eef2f9; padding: 0 1.2mm; border-radius: 1mm; font-size: 9.5pt; }
pre { background: #0d0d11; color:#e8ecf5; padding: 3mm 4mm; border-radius: 2mm; overflow:hidden; white-space: pre-wrap; }
pre code { background:none; color:inherit; }
blockquote { margin: 3mm 0; padding: 2mm 4mm; border-left: 3px solid var(--pink); background:#fdf1f4; }
.glowny { padding: 0; }
.nagl { position: running(nagl); }
"""

okladka = f"""
<section class="okladka">
  <img class="logo" src="{b64(LOGO_W)}">
  <div class="tytul">Poczta Gmail<br><span>dla Obsidiana</span></div>
  <div class="kreska"></div>
  <div class="pod">Instrukcja obsługi: instalacja, konfiguracja i opis każdego przycisku.</div>
  <div class="stopka">Wersja wtyczki {WERSJA} &nbsp;|&nbsp; Autor: Grzegorz Witt (Code Mason) &nbsp;|&nbsp; github.com/notprobonofoto/poczta-gmail-obsidian</div>
</section>"""

doc = f"""<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Poczta Gmail dla Obsidiana - instrukcja</title><style>{css}</style></head>
<body>{okladka}<main class="glowny">{html_tresc}</main></body></html>"""

html_plik = kat / "_instrukcja.html"
html_plik.write_text(doc, encoding="utf8")
pdf = kat / "instrukcja-poczta-gmail.pdf"
chrome = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
footer_note = "Poczta Gmail dla Obsidiana | Code Mason - Grzegorz Witt"
subprocess.run([chrome, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={pdf}", html_plik.as_uri()], check=True, stdin=subprocess.DEVNULL)
print("OK", pdf, pdf.stat().st_size // 1024, "KB")
