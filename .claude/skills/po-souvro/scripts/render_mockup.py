#!/usr/bin/env python3
"""Rend des maquettes HTML en PNG avec un navigateur headless (Playwright).

Usage :
    python scripts/render_mockup.py backlog/maquettes/inscription.html
    python scripts/render_mockup.py backlog/maquettes/            # tous les .html du dossier
    python scripts/render_mockup.py ecran.html --width 390 --height 844 --full-page

Chaque PNG est écrit à côté de son fichier HTML, avec le même nom.
Dépendance : pip install playwright && python -m playwright install chromium
"""

import argparse
import sys
from pathlib import Path

# 1440 x 900 : résolution d'écran portable la plus courante, lisible une fois
# l'image réduite dans une issue GitHub.
DEFAULT_WIDTH = 1440
DEFAULT_HEIGHT = 900
# Facteur 2 : texte net quand l'image est zoomée dans l'issue, poids raisonnable.
DEFAULT_SCALE = 2
# Laisse le temps aux polices web éventuelles de se charger avant la capture.
FONT_SETTLE_MS = 300


def collect_inputs(paths):
    files = []
    for raw in paths:
        p = Path(raw)
        if p.is_dir():
            files.extend(sorted(p.glob("*.html")))
        elif p.suffix.lower() == ".html" and p.exists():
            files.append(p)
        else:
            print(f"Ignoré : {raw} (ni un fichier .html existant ni un dossier)", file=sys.stderr)
    return files


def launch_browser(playwright):
    """Lance Chromium ; à défaut, le Chrome installé sur la machine."""
    try:
        return playwright.chromium.launch()
    except Exception as first_error:  # navigateur Playwright absent
        try:
            return playwright.chromium.launch(channel="chrome")
        except Exception:
            print(
                "Impossible de lancer un navigateur.\n"
                "Installe Chromium pour Playwright : python -m playwright install chromium\n"
                f"Erreur d'origine : {first_error}",
                file=sys.stderr,
            )
            sys.exit(2)


def main():
    parser = argparse.ArgumentParser(description="Rend des maquettes HTML en PNG.")
    parser.add_argument("paths", nargs="+", help="Fichiers .html ou dossiers")
    parser.add_argument("--width", type=int, default=DEFAULT_WIDTH)
    parser.add_argument("--height", type=int, default=DEFAULT_HEIGHT)
    parser.add_argument("--scale", type=float, default=DEFAULT_SCALE, help="Facteur de densité de pixels")
    parser.add_argument("--full-page", action="store_true", help="Capture toute la hauteur de la page")
    args = parser.parse_args()

    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright n'est pas installé : pip install playwright && python -m playwright install chromium",
              file=sys.stderr)
        sys.exit(2)

    files = collect_inputs(args.paths)
    if not files:
        print("Aucune maquette HTML à rendre.", file=sys.stderr)
        sys.exit(1)

    with sync_playwright() as pw:
        browser = launch_browser(pw)
        page = browser.new_page(
            viewport={"width": args.width, "height": args.height},
            device_scale_factor=args.scale,
        )
        for html in files:
            out = html.with_suffix(".png")
            page.goto(html.resolve().as_uri())
            page.wait_for_timeout(FONT_SETTLE_MS)
            page.screenshot(path=str(out), full_page=args.full_page)
            print(f"OK  {html} -> {out}")
        browser.close()


if __name__ == "__main__":
    main()
