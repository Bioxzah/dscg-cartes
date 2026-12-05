"""Builds the UE 1 "fiches flash" (fiches/<deckId>-flash.html): the essentials of a chapter, to reread
before the exam. Reuses the chapter fiche's head (style) and script ("Me tester" hides the table rows).

Run from the repo root: python3 pipeline/flash/build-flash.py
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CONTENT = json.loads((Path(__file__).parent / "flash-ue1.json").read_text(encoding="utf-8"))


FLASH_CSS = """
/* Fiche flash */
.flash-hint{color:var(--muted);font-size:15px;margin:0 0 10px}
.flash-rules{display:grid;gap:10px}
.flash-rules .card>header{padding:12px 16px 0}
.flash-rules .card h3{font-size:18.5px}
.flash-rules .syl{grid-template-columns:1.3fr 1fr;margin-top:10px}
.flash-rules .zone{padding:10px 16px 12px}
@media (max-width:820px){.flash-rules .syl{grid-template-columns:1fr}}
@media print{.flash-rules{gap:6px}.flash-rules .card h3{font-size:15px}.flash-rules .zone{padding:6px 12px 8px}.flash-rules .zone p,.foot p{font-size:12.5px}}
"""


def esc_attr(s: str) -> str:
    return s.replace("&", "&amp;").replace('"', "&quot;")


def build(deck_id: str, data: dict) -> str:
    fiche = (ROOT / "fiches" / f"{deck_id}.html").read_text(encoding="utf-8")
    head = fiche[: fiche.index('<div class="wrap">')]
    head = re.sub(r"<title>.*?</title>", f"<title>{data['title_tag']}</title>", head, count=1, flags=re.S)
    script = fiche[fiche.index('<button id="toggle"'):]
    head = head.replace("</style>", FLASH_CSS + "</style>", 1)

    rows = "\n".join(
        f"""    <article class="card"><header><h3>{r[0]}</h3></header><div class="syl">"""
        f"""<div class="zone maj hideable"><h4><b>Règle</b></h4><div class="zbody"><p>{r[1]}</p></div></div>"""
        f"""<div class="zone hideable"><h4><b>Issue</b></h4><div class="zbody"><p>{r[2]}</p></div></div></div></article>"""
        for r in data["regles"]
    )
    memos = "\n".join(f'    <p class="memo"><span class="tag">Mémo</span>{m}</p>' for m in data["memos"])
    traps = "\n".join(f'    <p class="trap"><span class="tag">Piège</span>{t}</p>' for t in data["pieges"])
    methode = "\n".join(f'    <p class="ex"><span class="tag">{t}</span>{m}</p>' for t, m in data["methode"])

    return f"""{head}<div class="wrap">

<header class="top">
  <p class="eyebrow">DSCG · UE 1 · Chapitre {data['chapitre']} · Fiche flash</p>
  <h1>{data['titre']}</h1>
  <p class="lede">L'essentiel pour résoudre un cas, à relire avant l'examen. Le détail et les exemples sont dans la fiche complète.</p>
</header>

<section class="stage t0" id="methode">
  <h2><span class="n">1</span>La méthode</h2>
  <div class="card"><div class="foot">
{methode}
  </div></div>
</section>

<section class="stage t2" id="regles">
  <h2><span class="n">2</span>Les règles qui tranchent</h2>
  <p class="flash-hint">Repère la situation dans le cas, puis récite la règle et l'issue : « Me tester » les cache.</p>
  <div class="flash-rules">
{rows}
  </div>
</section>

<section class="stage t3" id="memos">
  <h2><span class="n">3</span>Les mémos</h2>
  <div class="card"><div class="foot">
{memos}
  </div></div>
</section>

<section class="stage t5" id="pieges">
  <h2><span class="n">4</span>Les pièges</h2>
  <div class="card"><div class="foot">
{traps}
  </div></div>
</section>

<footer>
  <p>Fiche flash : seulement ce qui tranche un cas probable. En cas de doute, la fiche complète du chapitre prime.</p>
</footer>

</div>

{script}"""


for deck_id, data in CONTENT.items():
    out = ROOT / "fiches" / f"{deck_id}-flash.html"
    out.write_text(build(deck_id, data), encoding="utf-8")
    print(out.relative_to(ROOT), len(data["regles"]), "règles,", len(data["memos"]), "mémos,", len(data["pieges"]), "pièges")
