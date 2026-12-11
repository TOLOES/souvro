#!/usr/bin/env python3
"""Valide les tickets Markdown d'un dossier backlog/ avant publication.

Usage :
    python scripts/validate_tickets.py backlog/
    python scripts/validate_tickets.py backlog/ --priorities P0,P1,P2 --sizes XS,S,M,L,XL

Contrôles : en-tête YAML, sections obligatoires selon le type et la couche,
blocs JSON valides, endpoints, critères d'acceptation, maquettes présentes,
références entre tickets. Code de sortie 0 si aucune erreur, 1 sinon.
Dépendance : pip install pyyaml
"""

import argparse
import json
import re
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    print("PyYAML manque : pip install pyyaml", file=sys.stderr)
    sys.exit(2)

TYPES = {"epic", "story", "chore", "spike"}
LAYERS = {"front", "back", "fullstack", "none"}
REQUIRED_KEYS = ["id", "type", "layer", "title", "priority", "size", "estimate", "labels", "depends_on", "mockups"]
TITLE_PREFIX = {
    "epic": "[Epic]", "spike": "[Spike]",
    "front": "[Front]", "back": "[Back]", "fullstack": "[Front + Back]", "none": "[Chore]",
}
# Un critère d'acceptation sans les trois temps n'est pas vérifiable de façon binaire.
AC_PATTERN = re.compile(r"(étant donn[ée]+|given).*(quand|when).*(alors|then)", re.IGNORECASE | re.DOTALL)
ENDPOINT_PATTERN = re.compile(r"`(GET|POST|PUT|PATCH|DELETE) /[^`\s]*`")
ID_PATTERN = re.compile(r"^(E-\d{2}|T-\d{3})$")
# Deux critères minimum : un cas nominal et au moins un cas d'erreur ou d'accès.
MIN_ACCEPTANCE_CRITERIA = 2


def split_front_matter(text):
    if not text.startswith("---\n"):
        return None, text
    end = text.find("\n---\n", 4)
    if end == -1:
        return None, text
    return text[4:end], text[end + 5:]


def sections(body):
    """Renvoie {titre de niveau 2: contenu} en ignorant les blocs de code."""
    result, current, in_code = {}, None, False
    for line in body.splitlines():
        if line.lstrip().startswith("```"):
            in_code = not in_code
        if not in_code and line.startswith("## "):
            current = line[3:].strip()
            result[current] = ""
        elif current is not None:
            result[current] += line + "\n"
    return result


def required_sections(meta):
    kind, layer = meta.get("type"), meta.get("layer")
    if kind == "epic":
        return ["Objectif", "Valeur", "Périmètre", "Tickets", "Critères de fin d'epic"]
    req = ["Contexte", "Périmètre", "Critères d'acceptation", "Dépendances", "Définition de terminé"]
    if kind == "story":
        req.append("User story")
    if kind == "spike":
        req.append("Questions ouvertes")
    else:
        if layer in ("front", "back", "fullstack"):
            req.append("Rôles et permissions")
        if layer in ("front", "fullstack"):
            req.append("Front")
        if layer in ("back", "fullstack"):
            req.append("Back")
    return req


def check_ticket(path, meta, body, opts, errors):
    def err(msg):
        errors.append(f"{path.name}: {msg}")

    missing = [k for k in REQUIRED_KEYS if k not in meta]
    if meta.get("type") != "epic" and "epic" not in meta:
        missing.append("epic")
    if missing:
        err(f"clés manquantes dans l'en-tête : {', '.join(missing)}")

    tid, kind, layer = meta.get("id"), meta.get("type"), meta.get("layer")
    if tid and not ID_PATTERN.match(str(tid)):
        err(f"id '{tid}' invalide : attendu E-NN pour une epic ou T-NNN pour un ticket")
    if kind not in TYPES:
        err(f"type '{kind}' invalide, valeurs possibles : {', '.join(sorted(TYPES))}")
    if layer not in LAYERS:
        err(f"layer '{layer}' invalide, valeurs possibles : {', '.join(sorted(LAYERS))}")
    if meta.get("priority") not in opts.priorities:
        err(f"priority '{meta.get('priority')}' absente des options du board : {', '.join(opts.priorities)}")
    if meta.get("size") not in opts.sizes:
        err(f"size '{meta.get('size')}' absente des options du board : {', '.join(opts.sizes)}")
    if not isinstance(meta.get("estimate"), (int, float)):
        err("estimate doit être un nombre")
    for key in ("labels", "depends_on", "mockups"):
        if key in meta and not isinstance(meta[key], list):
            err(f"{key} doit être une liste (éventuellement vide : [])")

    title = str(meta.get("title", ""))
    expected = TITLE_PREFIX.get(kind if kind in ("epic", "spike") else layer)
    if expected and not title.startswith(expected):
        err(f"le titre doit commencer par '{expected}' (actuel : '{title}')")
    if kind == "story" and meta.get("size") == "XL":
        err("story de taille XL : découpe-la en tickets plus petits")

    found = sections(body)
    for name in required_sections(meta):
        if name not in found:
            err(f"section '## {name}' manquante")
        elif not found[name].strip():
            err(f"section '## {name}' vide")

    # Blocs JSON : ils fixent le contrat d'API, ils doivent être analysables.
    for i, block in enumerate(re.findall(r"```json\n(.*?)```", body, re.DOTALL), start=1):
        try:
            json.loads(block)
        except json.JSONDecodeError as exc:
            err(f"bloc JSON n°{i} invalide ({exc.msg}, ligne {exc.lineno}) : retire les commentaires et les '…'")

    if layer in ("back", "fullstack") and kind != "epic":
        back = found.get("Back", "")
        if not ENDPOINT_PATTERN.search(back):
            err("section Back : aucun endpoint au format `METHODE /chemin` (ex. `POST /api/v1/auth/register`)")
        for sub in ("### Réponse", "### Erreurs"):
            if back and sub not in back:
                err(f"section Back : sous-section '{sub}' manquante")

    if layer in ("front", "fullstack") and kind != "epic":
        front = found.get("Front", "")
        mockups = meta.get("mockups") or []
        if not mockups:
            err("ticket front sans maquette : renseigne 'mockups' dans l'en-tête")
        for rel in mockups:
            if not (path.parent / rel).exists():
                err(f"maquette introuvable : {rel} (chemin relatif au fichier du ticket)")
        if front and "### Maquette" not in front:
            err("section Front : sous-section '### Maquette' manquante")
        if front and "### États" not in front:
            err("section Front : sous-section '### États' manquante (chargement, vide, erreur, succès)")

    if kind in ("story", "chore", "spike"):
        ac = found.get("Critères d'acceptation", "")
        items = [line for line in ac.splitlines() if line.strip().startswith("- [ ]")]
        if len(items) < MIN_ACCEPTANCE_CRITERIA:
            err(f"{len(items)} critère(s) d'acceptation en case à cocher, minimum {MIN_ACCEPTANCE_CRITERIA}")
        if kind == "story":
            weak = [line.strip()[:60] for line in items if not AC_PATTERN.search(line)]
            for line in weak:
                err(f"critère sans 'Étant donné … quand … alors …' : {line}…")

    if layer in ("front", "back", "fullstack") and kind != "epic":
        perms = found.get("Rôles et permissions", "")
        if perms and "|" not in perms:
            err("section Rôles et permissions : ajoute un tableau action × rôle")


def main():
    parser = argparse.ArgumentParser(description="Valide les tickets d'un dossier backlog/.")
    parser.add_argument("folder")
    parser.add_argument("--priorities", default="P0,P1,P2", help="Options du champ priorité du board")
    parser.add_argument("--sizes", default="XS,S,M,L,XL", help="Options du champ taille du board")
    opts = parser.parse_args()
    opts.priorities = opts.priorities.split(",")
    opts.sizes = opts.sizes.split(",")

    folder = Path(opts.folder)
    files = sorted(p for p in folder.glob("*.md") if not p.name.startswith("."))
    if not files:
        print(f"Aucun ticket .md dans {folder}", file=sys.stderr)
        sys.exit(1)

    errors, tickets = [], {}
    for path in files:
        raw, body = split_front_matter(path.read_text(encoding="utf-8"))
        if raw is None:
            errors.append(f"{path.name}: en-tête YAML absent (le fichier doit commencer par '---')")
            continue
        try:
            meta = yaml.safe_load(raw) or {}
        except yaml.YAMLError as exc:
            errors.append(f"{path.name}: en-tête YAML illisible : {exc}")
            continue
        tid = meta.get("id")
        if tid in tickets:
            errors.append(f"{path.name}: id '{tid}' déjà utilisé par {tickets[tid][0].name}")
        tickets[tid] = (path, meta)
        check_ticket(path, meta, body, opts, errors)

    known = set(tickets)
    for tid, (path, meta) in tickets.items():
        epic = meta.get("epic")
        if meta.get("type") != "epic" and epic and epic not in known:
            errors.append(f"{path.name}: epic '{epic}' introuvable dans {folder}")
        for dep in meta.get("depends_on") or []:
            if dep not in known:
                errors.append(f"{path.name}: dépendance '{dep}' introuvable dans {folder}")

    if errors:
        print(f"{len(errors)} erreur(s) dans {len(files)} ticket(s) :")
        for line in errors:
            print(f"  - {line}")
        sys.exit(1)
    print(f"OK : {len(files)} ticket(s) valides.")


if __name__ == "__main__":
    main()
