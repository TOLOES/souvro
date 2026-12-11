# Publier les tickets sur GitHub

## Sommaire

- Préparer : export et ordre de publication
- Voie A : CLI `gh` (par défaut)
- Voie B : navigateur connecté à GitHub
- Maquettes dans les issues
- Vérification finale

## Préparer : export et ordre de publication

1. Le dossier `backlog/` doit passer `.claude/skills/po-souvro/scripts/validate_tickets.py` sans erreur et avoir été validé par l'utilisateur.
2. Exporte les tickets :

   ```bash
   python3 .claude/skills/po-souvro/scripts/export_issues.py backlog/ --repo OWNER/REPO --project OWNER/NUMERO
   ```

   Pour chaque ticket, le script écrit dans `backlog/.export/` le corps de l'issue (`<id>.body.md`, sans l'en-tête YAML, références `T-…` remplacées par `#numéro` quand l'issue cible est déjà publiée) et un fichier `<id>.json` (titre, labels, champs du board, URL de création préremplie).
3. Ordre : epics d'abord, puis tickets dans l'ordre de leurs dépendances. Après chaque publication, renseigne `github: <numéro>` dans l'en-tête du fichier, puis relance l'export : les tickets suivants citeront les bons numéros.
4. Un fichier dont `github` est déjà renseigné correspond à une issue existante : mets-la à jour, ne la recrée pas.

## Voie A : CLI `gh`

À utiliser quand `gh auth status` montre un compte connecté avec les scopes `repo` et `project` (sinon : `gh auth refresh -s project`).

Repère une fois les identifiants du board :

```bash
gh project view NUMERO --owner OWNER --format json --jq .id          # PROJECT_ID
gh project field-list NUMERO --owner OWNER --format json             # FIELD_ID et OPTION_ID
```

Crée les labels manquants (sans effet s'ils existent) :

```bash
gh label create back --repo OWNER/REPO --color 1D76DB --description "Backend" --force
```

Pour chaque ticket :

```bash
URL=$(gh issue create --repo OWNER/REPO --title "$TITRE" --body-file backlog/.export/T-004.body.md --label back,auth,v0.1)
ITEM=$(gh project item-add NUMERO --owner OWNER --url "$URL" --format json --jq .id)
gh project item-edit --id "$ITEM" --project-id "$PROJECT_ID" --field-id "$PRIORITY_FIELD" --single-select-option-id "$P0_OPTION"
gh project item-edit --id "$ITEM" --project-id "$PROJECT_ID" --field-id "$SIZE_FIELD" --single-select-option-id "$M_OPTION"
gh project item-edit --id "$ITEM" --project-id "$PROJECT_ID" --field-id "$ESTIMATE_FIELD" --number 3
```

Rattache chaque ticket à son epic (sous-issue) :

```bash
PARENT=$(gh issue view 1 --repo OWNER/REPO --json id --jq .id)
CHILD=$(gh issue view 4 --repo OWNER/REPO --json id --jq .id)
gh api graphql -f query='mutation($p:ID!,$c:ID!){addSubIssue(input:{issueId:$p,subIssueId:$c}){issue{number}}}' -f p="$PARENT" -f c="$CHILD"
```

Les options de ces commandes évoluent : en cas d'erreur, vérifie avec `gh <commande> --help` avant de réessayer. `gh` ne téléverse pas d'images : joins les maquettes par la voie B, puis remplace le lien local dans le corps (`gh issue edit NUMERO --body-file …`).

## Voie B : navigateur connecté à GitHub

À utiliser quand `gh` n'est pas authentifié. Vérifie d'abord que la session du navigateur est connectée au bon compte. Sinon, l'utilisateur se connecte lui-même : ne saisis jamais de mot de passe ni de jeton.

Pour chaque ticket :

1. Ouvre l'URL `create_url` du fichier `<id>.json`. Elle préremplit titre, corps, labels et board. Si le fichier indique `body_in_url: false` (corps trop long pour une URL), colle le contenu de `<id>.body.md` dans l'éditeur.
2. Joins les maquettes (section suivante).
3. Vérifie l'aperçu (onglet « Preview ») : titres, tableaux, cases à cocher, image.
4. Clique « Create ».
5. Dans la barre latérale de l'issue, section du board : règle Status, Priority, Size et Estimate selon le fichier `<id>.json`.
6. Sur l'epic, utilise « Create sub-issue » → « Add existing issue » pour rattacher le ticket.

Pour régler les champs de nombreux tickets d'un coup, passe par une vue tableau du board :

- Sélectionne une cellule, puis Entrée, la valeur, Entrée. La validation **descend d'une ligne** : n'appuie pas sur la flèche du bas en plus.
- Arrête-toi sur la dernière ligne. Une validation de plus tombe dans « Add item » et ouvre la création d'une issue : annule-la.
- L'ordre des lignes peut changer quand une valeur change. Contrôle le résultat ligne par ligne (numéro d'issue → valeur) plutôt qu'à l'écran.

## Maquettes dans les issues

GitHub héberge les images téléversées dans une issue et insère leur URL (`https://github.com/user-attachments/assets/…`). Dans un repo public, ces images sont publiques.

- Dans l'éditeur de l'issue, téléverse le PNG à l'endroit de la section `### Maquette` (glisser-déposer, ou champ fichier de l'éditeur avec un outil de téléversement).
- Attends que le texte `![…](https://github.com/user-attachments/…)` remplace le libellé « Uploading… ».
- Supprime le lien local `maquettes/….png` qui ne fonctionnerait pas sur GitHub.

Si le téléversement est impossible avec les outils disponibles, publie l'issue sans l'image, puis demande à l'utilisateur de glisser le PNG dans l'issue et indique-lui le fichier exact.

## Vérification finale

Ouvre le board et contrôle pour chaque ticket :

- [ ] l'issue est dans la bonne colonne (Backlog par défaut, Ready si elle n'a plus de question ouverte)
- [ ] Priority, Size et Estimate correspondent à l'en-tête
- [ ] le ticket apparaît comme sous-issue de son epic
- [ ] la maquette s'affiche dans l'issue
- [ ] les références `#numéro` pointent vers les bonnes issues

Signale à l'utilisateur toute différence que tu n'as pas pu corriger.
