#!/usr/bin/env python3
"""Prépare la publication des tickets de backlog/ en issues GitHub.

Usage :
    python scripts/export_issues.py backlog/ --repo OWNER/REPO --project OWNER/NUMERO

Écrit dans backlog/.export/, pour chaque ticket :
  - <id>.body.md : corps de l'issue, sans en-tête YAML, références T-…/E-… remplacées
    par #numéro quand le ticket cible porte déjà 'github: <numéro>' ;
  - <id>.json    : titre, labels, champs du board et URL de création préremplie.
Affiche ensuite l'ordre de publication conseillé (epics, puis dépendances d'abord).
Dépendance : pip install pyyaml
"""

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import quote

try:
    import yaml
except ImportError:
    print("PyYAML manque : pip install pyyaml", file=sys.stderr)
    sys.exit(2)

# Au-delà d'environ 8 000 caractères, des serveurs et navigateurs tronquent ou
# rejettent l'URL : le corps est alors collé à la main dans l'éditeur.
MAX_URL_LENGTH = 8000
REF_PATTERN = re.compile(r"\b(E-\d{2}|T-\d{3})\b")


def load(folder):
    tickets = {}
    for path in sorted(folder.glob("*.md")):
        text = path.read_text(encoding="utf-8")
        if not text.startswith("---\n"):
            print(f"Ignoré (pas d'en-tête) : {path.name}", file=sys.stderr)
            continue
        end = text.find("\n---\n", 4)
        meta = yaml.safe_load(text[4:end]) or {}
        tickets[meta["id"]] = {"path": path, "meta": meta, "body": text[end + 5:].lstrip("\n")}
    return tickets


def publication_order(tickets):
    """Epics d'abord, puis tri topologique sur depends_on."""
    order, seen = [], set()

    def visit(tid, stack=()):
        if tid in seen or tid not in tickets:
            return
        if tid in stack:
            print(f"Cycle de dépendances détecté autour de {tid}", file=sys.stderr)
            return
        for dep in tickets[tid]["meta"].get("depends_on") or []:
            visit(dep, stack + (tid,))
        seen.add(tid)
        order.append(tid)

    for tid in sorted(t for t in tickets if tickets[t]["meta"].get("type") == "epic"):
        visit(tid)
    for tid in sorted(tickets):
        visit(tid)
    return order


def main():
    parser = argparse.ArgumentParser(description="Exporte les tickets pour publication GitHub.")
    parser.add_argument("folder")
    parser.add_argument("--repo", required=True, help="OWNER/REPO")
    parser.add_argument("--project", help="OWNER/NUMERO du board GitHub Projects")
    args = parser.parse_args()

    folder = Path(args.folder)
    tickets = load(folder)
    if not tickets:
        print("Aucun ticket à exporter.", file=sys.stderr)
        sys.exit(1)
    numbers = {tid: t["meta"].get("github") for tid, t in tickets.items() if t["meta"].get("github")}
    out_dir = folder / ".export"
    out_dir.mkdir(exist_ok=True)

    def replace_ref(match):
        num = numbers.get(match.group(1))
        return f"#{num}" if num else match.group(1)

    for tid, t in tickets.items():
        meta = t["meta"]
        body = REF_PATTERN.sub(replace_ref, t["body"])
        (out_dir / f"{tid}.body.md").write_text(body, encoding="utf-8")

        params = f"title={quote(meta['title'])}"
        if meta.get("labels"):
            params += f"&labels={quote(','.join(map(str, meta['labels'])))}"
        if args.project:
            params += f"&projects={quote(args.project)}"
        base = f"https://github.com/{args.repo}/issues/new?{params}"
        with_body = f"{base}&body={quote(body)}"
        body_in_url = len(with_body) <= MAX_URL_LENGTH

        payload = {
            "id": tid,
            "github": meta.get("github"),
            "title": meta["title"],
            "labels": meta.get("labels", []),
            "fields": {"Priority": meta.get("priority"), "Size": meta.get("size"),
                       "Estimate": meta.get("estimate")},
            "epic": meta.get("epic"),
            "epic_github": numbers.get(meta.get("epic")),
            "mockups": [str((t["path"].parent / m).resolve()) for m in meta.get("mockups") or []],
            "body_file": str((out_dir / f"{tid}.body.md").resolve()),
            "body_in_url": body_in_url,
            "create_url": with_body if body_in_url else base,
        }
        (out_dir / f"{tid}.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    print("Ordre de publication :")
    for tid in publication_order(tickets):
        meta = tickets[tid]["meta"]
        state = f"déjà publié (#{meta['github']})" if meta.get("github") else "à publier"
        print(f"  {tid}  {meta['title']}  [{state}]")
    print(f"Fichiers écrits dans {out_dir}/")


if __name__ == "__main__":
    main()
