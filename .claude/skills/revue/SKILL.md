---
name: revue
description: Relecture indépendante des changements de la branche courante par rapport à develop, au regard des critères d'acceptation de l'issue GitHub et des règles du projet. À lancer avant d'ouvrir une PR.
argument-hint: "[numéro-issue]"
disable-model-invocation: true
context: fork
agent: reviewer
background: false
allowed-tools: Bash(git branch *) Bash(git status *) Bash(git diff *) Bash(git log *) Bash(gh issue view *)
---

Relis les changements ci-dessous et rends ton compte rendu au format défini dans tes instructions.

## Branche

!`git branch --show-current`

## Commits depuis develop

!`git log --oneline develop..HEAD 2>/dev/null || echo "Branche develop introuvable en local"`

## Fichiers modifiés (commités ou non)

!`git diff develop --stat 2>/dev/null || git diff --stat`

## Fichiers non suivis

Lis chacun de ces fichiers en entier : ils n'apparaissent pas dans le diff.

!`git status --short --untracked-files=all | grep '^??' || echo "Aucun"`

## Diff par rapport à develop

!`git diff develop 2>/dev/null || git diff`

## Issue

!`gh issue view $0 2>/dev/null || echo "Issue non fournie ou gh indisponible. Si le nom de la branche contient un numéro (feat/<n°>-…), signale-le pour relancer /revue <n°>."`

## Consignes

- Lis `CLAUDE.md` et les fichiers de `.claude/rules/` qui concernent les dossiers modifiés avant de juger.
- Prends les critères d'acceptation et le contrat d'API dans l'issue ci-dessus, pas dans ta mémoire.
- Si le diff est vide, réponds seulement : « Aucun changement par rapport à develop. »
