---
name: demarrer-ticket
description: Prépare le travail sur une issue GitHub de Souvro, vérifie ses dépendances, crée la branche depuis develop et transforme les critères d'acceptation en plan de travail, sans écrire le code. À lancer au début de chaque ticket.
argument-hint: "<numéro-issue>"
disable-model-invocation: true
allowed-tools: Bash(git status *) Bash(git branch *) Bash(git fetch *) Bash(git switch *) Bash(git pull *) Bash(gh issue view *)
---

Ticket demandé : #$0

## État du repo

!`git branch --show-current`

!`git status --short`

## Issue

!`gh issue view $0 2>/dev/null || echo "ÉCHEC : issue introuvable ou gh non authentifié (gh auth status)."`

## Étapes

1. **Arrêter si besoin.** Si l'issue est introuvable, s'arrêter et dire pourquoi. Si l'arbre de travail contient des changements, les lister et demander au développeur de les commiter ou de les mettre de côté avant de continuer.

2. **Vérifier les dépendances.** Pour chaque issue de la ligne « Bloqué par », lancer `gh issue view <n°> --json state,title`. Si l'une est encore ouverte, le signaler et demander s'il faut continuer quand même.

3. **Créer la branche.** Préfixe selon le titre : `[Back]` ou `[Front]` → `feat/`, `[Chore]` → `chore/`, un bug → `fix/`. Sujet en kebab-case, 3 à 5 mots, sans accents (`feat/17-membres-invitations`). Puis :
   ```
   git fetch origin
   git switch develop && git pull --ff-only
   git switch -c <branche>
   ```
   Si la branche existe déjà, s'y placer avec `git switch <branche>` au lieu de la recréer.

4. **Rendre le plan.** Au développeur, en français :
   - Le contexte du ticket en deux phrases.
   - Les critères d'acceptation en liste de cases à cocher, chacun avec le test qui le prouvera (niveau : domaine, cas d'usage, intégration ou composant).
   - Le contrat d'API à respecter (endpoint, statuts, types d'erreur) pour un ticket Back, ou la maquette et les états pour un ticket Front.
   - Les règles de `.claude/rules/` qui s'appliquent aux dossiers concernés.
   - Un premier pas, au niveau d'aide 1 de `CLAUDE.md` : une question ou une piste, sans code (pour un ticket `[Back]` ou `[Front]`).

Répartition selon la section « Mode de travail » de `CLAUDE.md` : pour un ticket `[Back]` ou `[Front]`, ne crée ni ne modifie aucun fichier de code, le développeur écrit l'implémentation. Pour un ticket `[Chore]` de configuration ou d'outillage, propose d'implémenter toi-même après le plan, et attends l'accord. Rappelle en fin de plan de lancer `/revue $0` avant d'ouvrir la PR.
