---
name: po-souvro
description: Rédige des tickets de backlog dignes d'un Product Owner (epics, user stories, chores) puis les publie en issues GitHub sur un board GitHub Projects. Chaque ticket précise le contexte, la couche (front, back ou les deux), les critères d'acceptation, la maquette des écrans front, le contrat d'API back avec les réponses JSON, et les rôles autorisés. À utiliser dès que l'utilisateur veut créer, rédiger, découper ou affiner des tickets, des user stories, un backlog, un board kanban ou des issues GitHub, même s'il ne parle pas de Product Owner.
argument-hint: "[périmètre, par ex. v0.2 ou « epic E-02 »]"
disable-model-invocation: true
---

# PO Souvro : rédiger des tickets de Product Owner

Un bon ticket permet à un développeur de livrer la bonne chose sans poser de question, et à un relecteur de vérifier objectivement qu'elle est terminée. Il décrit le **quoi** et le **pourquoi**, pas le **comment** : le développeur choisit l'implémentation. Seul le contrat d'API (endpoint, requête, réponse, erreurs) est fixé, car le front et le back en dépendent tous les deux.

## Workflow

Périmètre demandé : $ARGUMENTS

Copie cette checklist et coche chaque étape :

```
Avancement :
- [ ] 1. Rassembler le contexte du projet et du board
- [ ] 2. Découper en epics et tickets
- [ ] 3. Rédiger chaque ticket dans backlog/
- [ ] 4. Produire les maquettes des tickets front
- [ ] 5. Valider avec .claude/skills/po-souvro/scripts/validate_tickets.py jusqu'à 0 erreur
- [ ] 6. Relire avec la grille qualité
- [ ] 7. Faire valider les brouillons par l'utilisateur
- [ ] 8. Publier sur GitHub
- [ ] 9. Vérifier sur GitHub et reporter les numéros d'issues
```

### 1. Rassembler le contexte

Lis ce qui existe avant d'écrire : document de référence ou specs, README, `CLAUDE.md`, ADR, issues déjà ouvertes (pour ne pas créer de doublon), et le board cible. Sur le board, relève les colonnes du champ Status, les champs personnalisés (priorité, taille, estimation, dates) et leurs options exactes : les tickets doivent utiliser ces valeurs, pas des valeurs inventées.

Note aussi les conventions du projet qui se retrouvent dans les tickets : rôles utilisateurs, format des erreurs d'API, format des montants et des dates, langue des tickets (celle demandée par l'utilisateur, sinon celle du repo).

Si une information manque et change le découpage (rôles, périmètre d'une version), pose la question avant de rédiger.

### 2. Découper

- **Epic** : un objectif livrable (souvent une version ou un module). Ses tickets en sont les sous-issues.
- **Story** : un incrément visible par un utilisateur, testable seul, livrable en 3 jours au plus (critères INVEST).
- **Chore** : travail technique sans valeur visible directe (outillage, CI, configuration).
- **Spike** : investigation limitée dans le temps, dont le livrable est une décision écrite.

Règle de découpage front/back : quand une fonctionnalité a au moins un écran et au moins un endpoint, crée un ticket **Back** qui fixe le contrat d'API et un ticket **Front** qui en dépend. Les deux peuvent avancer en parallèle et restent petits. Un ticket **Front + Back** n'est justifié que pour un changement de taille XS ou S.

Une story estimée XL est trop grosse : découpe-la avant de rédiger.

### 3. Rédiger

Écris un fichier Markdown par ticket dans `backlog/`, nommé `<id>-<sujet>.md` (`T-004-back-inscription.md`). Ce dossier est le plan vérifiable avant publication.

Suis strictement le gabarit de [references/ticket-template.md](references/ticket-template.md) : en-tête YAML, sections obligatoires selon le type et la couche. Les intitulés de section sont fixes, car le validateur et les relecteurs s'y repèrent. Pour le ton et le niveau de détail attendus, lis les deux exemples complets de [references/examples.md](references/examples.md).

Points qui font la différence :

- **Critères d'acceptation** au format Étant donné / Quand / Alors, chacun binaire (vrai ou faux sans interprétation). Couvre le cas nominal, au moins un cas d'erreur et le contrôle d'accès.
- **Rôles et permissions** des deux côtés : ce que le front affiche ou masque, et ce que le back refuse (avec le code HTTP). Le back ne fait jamais confiance au front.
- **Réponses JSON réalistes** : vrais noms de champs, identifiants au format du projet, dates ISO 8601. Un exemple vague (`"data": {}`) ne fixe aucun contrat.
- **États d'écran** pour chaque vue front : chargement, vide, erreur, succès.

### 4. Maquettes front

Chaque ticket Front ou Front + Back joint une maquette annotée de l'écran à produire. Suis [references/mockups.md](references/mockups.md) : maquette HTML avec les couleurs du projet, rendue en PNG par `.claude/skills/po-souvro/scripts/render_mockup.py`, puis inspectée visuellement avant d'être référencée dans le ticket.

### 5. Valider

Lance :

```bash
python3 .claude/skills/po-souvro/scripts/validate_tickets.py backlog/
```

Le script vérifie l'en-tête, les sections obligatoires, les JSON, les endpoints, les maquettes et les références entre tickets. Corrige chaque erreur signalée et relance. **Ne passe à l'étape suivante qu'avec 0 erreur.**

### 6. Relire avec la grille qualité

Relis chaque ticket comme le développeur qui le prendra demain :

- Puis-je commencer sans poser de question ?
- Chaque critère d'acceptation est-il vérifiable par un test ?
- Le ticket impose-t-il une solution technique qu'il devrait laisser ouverte ?
- Les cas d'erreur, l'état vide et le contrôle d'accès sont-ils couverts ?
- Les termes sont-ils ceux du glossaire du projet, partout les mêmes ?
- La taille est-elle cohérente avec le contenu ?

### 7. Faire valider avant publication

Publier crée du contenu visible par d'autres (un repo public l'est par tout le monde). Présente à l'utilisateur la liste des tickets (identifiant, titre, couche, priorité, taille) et les maquettes, puis attends son accord explicite. Intègre ses corrections dans `backlog/` et revalide.

### 8. Publier

Suis [references/github-publishing.md](references/github-publishing.md) : labels, issues, ajout au board, valeurs des champs, liens epic → sous-issues. Publie les epics d'abord, puis les tickets dans l'ordre de leurs dépendances.

### 9. Vérifier

Ouvre le board et contrôle chaque issue : colonne, priorité, taille, estimation, parent, maquette visible. Reporte le numéro d'issue dans le champ `github` de l'en-tête de chaque fichier : une relance mettra alors à jour l'issue au lieu d'en créer une seconde.

## Conventions par défaut

À remplacer par celles du board quand elles diffèrent :

| Taille | Durée indicative | Estimation (points) |
| --- | --- | --- |
| XS | moins d'une demi-journée | 1 |
| S | une journée | 2 |
| M | 2 à 3 jours | 3 |
| L | environ une semaine | 5 |
| XL | trop gros : à découper | 8 |

Les points suivent une suite proche de Fibonacci, pour que l'écart entre deux tailles reflète l'incertitude qui grandit avec la taille.

| Priorité | Signification |
| --- | --- |
| P0 | Bloque la version : sans lui, elle ne peut pas sortir |
| P1 | Attendu dans la version, repoussable en dernier recours |
| P2 | Confort, peut glisser à la version suivante |

## Fichiers du skill

Les chemins sont relatifs au dossier du skill, `.claude/skills/po-souvro/`. Lance les scripts depuis la racine du repo avec `python3 .claude/skills/po-souvro/scripts/<script>.py`.

- [references/ticket-template.md](references/ticket-template.md) : gabarit exact des epics et des tickets, avec les sections obligatoires.
- [references/examples.md](references/examples.md) : un ticket Back et un ticket Front complets.
- [references/mockups.md](references/mockups.md) : produire et joindre les maquettes.
- [references/github-publishing.md](references/github-publishing.md) : publier avec `gh` ou avec le navigateur.
- `scripts/validate_tickets.py` : à exécuter, valide le dossier `backlog/`.
- `scripts/render_mockup.py` : à exécuter, transforme une maquette HTML en PNG.
- `scripts/export_issues.py` : à exécuter, prépare le corps et les champs de chaque issue et l'ordre de publication.
- `assets/mockup-base.html` : point de départ d'une maquette.
