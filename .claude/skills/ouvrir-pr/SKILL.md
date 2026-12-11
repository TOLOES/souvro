---
name: ouvrir-pr
description: Rédige et ouvre la pull request de la branche courante vers develop, en anglais, avec un titre Conventional Commits, un corps rempli à partir de l'issue GitHub (critères d'acceptation, vérifications réelles) et `Closes #<n°>`. À lancer quand la branche est poussée et que /revue est passée.
argument-hint: "[numéro-issue]"
disable-model-invocation: true
allowed-tools: Bash(git status *) Bash(git branch *) Bash(git fetch *) Bash(git log *) Bash(git diff *) Bash(git rev-parse *) Bash(gh issue view *) Bash(gh pr view *) Bash(gh pr list *)
---

Numéro d'issue fourni : « $0 » (vide : le déduire de la branche).

## Branche

!`git branch --show-current`

## Arbre de travail

!`git status --short --branch`

## Commits depuis origin/develop

!`git fetch origin --quiet 2>/dev/null; git log --oneline origin/develop..HEAD 2>/dev/null || echo "origin/develop introuvable"`

## Fichiers modifiés

!`git diff --stat origin/develop...HEAD 2>/dev/null`

## PR existante pour cette branche

!`gh pr view --json number,title,state,url 2>/dev/null || echo "Aucune"`

## Étapes

1. **Arrêter si besoin.** S'arrêter et dire pourquoi si :
   - la branche est `develop` ou `main` ;
   - l'arbre de travail contient des changements non commités (les lister) ;
   - la branche n'a pas de branche distante, ou a des commits non poussés (`ahead` dans l'état ci-dessus). Proposer la commande `git push -u origin <branche>` sans la lancer : on ne pousse jamais sans accord ;
   - une PR ouverte existe déjà : donner son lien et proposer de mettre à jour son corps plutôt que d'en créer une.

2. **Trouver l'issue.** Prendre le numéro fourni, sinon celui du nom de branche (`feat/17-…` → 17). Lancer `gh issue view <n°> --json number,title,body,labels`. Sans numéro (branche d'outillage comme `chore/claude-code-setup`), continuer sans issue : pas de `Closes`, pas de section critères d'acceptation.

3. **Lire le travail.** Lire les commits et le diff (`git diff origin/develop...HEAD`, fichier par fichier si le diff est long). Le corps de la PR décrit ce que fait le code, pas ce que promettait le ticket.

4. **Rédiger le titre.** Format Conventional Commits, **en anglais et à l'impératif**, car la fusion en squash en fait le message du commit sur `develop` : `<type>(<portée>): <summary in lowercase>` (`feat(auth): add refresh token rotation`), 72 caractères maximum, sans point final. Type selon la branche (`feat/` → `feat`, `fix/` → `fix`, `chore/` → `chore`), portée = module ou paquet principal touché (`auth`, `web`, `workspace`…).

5. **Rédiger le corps**, **en anglais**, avec ce gabarit (supprimer une section vide plutôt que d'écrire « N/A »). Les identifiants des critères (`CA-1`…) reprennent ceux de l'issue, pour la traçabilité :

   ```markdown
   ## Context
   <2 sentences: the problem this PR solves, link to the issue>

   ## Changes
   - <visible or structural change, one per line, grouped by package>

   ## Acceptance criteria
   - [x] **CA-1** — <summary>: <test or check that proves it, with the test file path>
   - [ ] **CA-2** — <summary>: not covered, <reason>

   ## Checks
   | Command | Result |
   | --- | --- |
   | `pnpm lint` | <actual result> |
   | `pnpm typecheck` | <actual result> |
   | `pnpm test` | <actual result, number of tests> |

   ## Notes for reviewers
   - <debatable choice, accepted debt, related ADR>

   Closes #<n°>
   ```

   - Cocher un CA seulement s'il est prouvé par un test ou une vérification décrite. Sinon le laisser décoché et dire pourquoi.
   - Les résultats de vérification sont ceux d'une exécution réelle dans cette session. Lancer `pnpm lint`, `pnpm typecheck` et `pnpm test` sur les paquets touchés si les scripts existent dans `package.json` ; s'ils n'existent pas encore, l'écrire dans le tableau au lieu d'inventer un résultat.
   - Mentionner dans « Notes for reviewers » si `/revue` n'a pas été lancée.

6. **Faire valider.** Montrer au développeur le titre, le corps et les labels proposés (ceux de l'issue), puis demander l'accord explicite avant de créer la PR.

7. **Créer la PR**, seulement après accord :
   ```
   gh pr create --base develop --head <branche> --title "<titre>" --assignee @me --label "<label1>,<label2>" --body-file - <<'EOF'
   <corps>
   EOF
   ```
   Donner le lien de la PR. Ne jamais fusionner : la fusion en squash est faite par le développeur.
