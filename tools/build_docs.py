#!/usr/bin/env python3
"""Render docs/src/*.md (Claude Docs markdown exports) into docs/<slug>/index.html.

Usage: python3 tools/build_docs.py
Source of truth is the Claude Docs; docs/src/ holds their latest markdown exports.
"""
import datetime
import html
import pathlib
import re

import markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "src"
OUT = ROOT / "docs"

# slug -> (title, Claude Doc link)
DOCS = {
    "world-bible": ("Lishia World Bible", "https://claude.ai/artifact/1ZNkGDBMChshqwXrd6hBjY"),
    "update-log": ("Lishia Update Log", "https://claude.ai/artifact/NRekMuKEMMEhB7HpiW1yeb"),
    "stats": ("Lishia Stats & Comparisons", "https://claude.ai/artifact/LRHVryWFvF5WHD5uj7n8r6"),
    "people": ("The People of Lishia", "https://claude.ai/artifact/4r5B7VVsUbhbpGak4KrP7g"),
}
# Claude Doc links point at the site's own copies so public visitors can follow them.
LINK_MAP = {url: f"../{slug}/" for slug, (_, url) in DOCS.items()}
LINK_MAP["https://mdmccredy.github.io/lishia/"] = "../../"
LINK_MAP["https://claude.ai/artifact/Rmdy2UUJn9qvzWTRJBcWTx"] = "../../map/"

MONTHS = {m: i for i, m in enumerate(
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], 1)}

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Republic of Lishia</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}app/shell.css">
<link rel="stylesheet" href="{root}docs/docs.css">
</head>
<body data-root="{root}" data-site="gov.lh">
<main class="ls-main doc">
{body}
<p class="synced">Copy of the Claude Doc, last synced {synced}.</p>
</main>
<script src="{root}app/shell.js"></script>
</body>
</html>
"""


def us_date(m):
    mon, day, year = m.group(1), int(m.group(2)), m.group(3)
    return f"{MONTHS[mon]:02d}/{day:02d}/{year}"


def render(md_text):
    # Byline "Dec 18, 2026 · @Max McCredy" -> "12/18/2026 · Max McCredy"
    md_text = re.sub(r"\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{4})\b", us_date, md_text)
    md_text = md_text.replace("@Max McCredy", "Max McCredy")
    md_text = md_text.replace("\\~", "~")
    # Task boxes
    md_text = re.sub(r"^(\s*)- \[ \] ", r"\1- ☐ ", md_text, flags=re.M)
    md_text = re.sub(r"^(\s*)- \[x\] ", r"\1- ☑ ", md_text, flags=re.M | re.I)
    out = markdown.markdown(md_text, extensions=["tables", "sane_lists"])
    for src, dst in LINK_MAP.items():
        out = out.replace(f'href="{src}"', f'href="{dst}"')
    # Remaining external links open in a new tab
    out = re.sub(r'<a href="(https?://[^"]+)"', r'<a href="\1" target="_blank" rel="noopener"', out)
    # Wide tables scroll on phones
    out = out.replace("<table>", '<div class="tbl"><table>').replace("</table>", "</table></div>")
    return out


def main():
    synced = datetime.date.today().strftime("%m/%d/%Y")
    cards = []
    for slug, (title, _) in DOCS.items():
        src = SRC / f"{slug}.md"
        if not src.exists():
            continue
        body = render(src.read_text(encoding="utf-8"))
        d = OUT / slug
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(
            PAGE.format(title=html.escape(title), root="../../", body=body, synced=synced), encoding="utf-8")
        cards.append(f'<li><a href="{slug}/">{html.escape(title)}</a></li>')
    index_body = "<h1>Documents</h1>\n<p>The canon and records of the Republic of Lishia.</p>\n<ul class=\"doclist\">" + "".join(cards) + "</ul>"
    (OUT / "index.html").write_text(
        PAGE.format(title="Documents", root="../", body=index_body, synced=synced), encoding="utf-8")
    print(f"Built {len(cards)} docs")


if __name__ == "__main__":
    main()
