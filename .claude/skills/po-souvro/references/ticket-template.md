# Gabarit des tickets

## Sommaire

- En-tête YAML
- Sections obligatoires selon le type et la couche
- Gabarit d'epic
- Gabarit de ticket (story, chore, spike)
- Règles d'écriture par section

## En-tête YAML

Chaque fichier de `backlog/` commence par cet en-tête. Utilise exactement ces clés.

```yaml
---
id: T-004                      # identifiant local : E-NN pour une epic, T-NNN pour un ticket
type: story                    # epic | story | chore | spike
layer: back                    # front | back | fullstack | none
title: "[Back] Inscription d'un utilisateur"
epic: E-01                     # obligatoire sauf pour une epic
priority: P0                   # une option du champ Priorité du board
size: M                        # une option du champ Taille du board
estimate: 3                    # nombre, cohérent avec la taille
labels: [back, auth, v0.1]
depends_on: [T-002]            # identifiants locaux, liste vide si aucun
mockups: []                    # chemins relatifs vers les PNG, obligatoire si layer = front ou fullstack
github: null                   # numéro d'issue, renseigné après publication
---
```

Préfixe du titre selon la couche : `[Front]`, `[Back]`, `[Front + Back]`, `[Chore]`, `[Spike]`, `[Epic]`. Le titre décrit le résultat pour l'utilisateur (« Inscription d'un utilisateur »), pas la tâche technique (« Créer le contrôleur auth »).

## Sections obligatoires selon le type et la couche

| Section | epic | story / chore front | story / chore back | story / chore fullstack | spike |
| --- | --- | --- | --- | --- | --- |
| `## Objectif` | oui | | | | |
| `## Valeur` | oui | | | | |
| `## Tickets` | oui | | | | |
| `## Critères de fin d'epic` | oui | | | | |
| `## Contexte` | | oui | oui | oui | oui |
| `## User story` | | story | story | story | |
| `## Périmètre` | oui | oui | oui | oui | oui |
| `## Règles métier` | | si règle | si règle | si règle | |
| `## Rôles et permissions` | | oui | oui | oui | |
| `## Front` | | oui | | oui | |
| `## Back` | | | oui | oui | |
| `## Critères d'acceptation` | | oui | oui | oui | oui |
| `## Dépendances` | | oui | oui | oui | oui |
| `## Définition de terminé` | | oui | oui | oui | oui |
| `## Questions ouvertes` | | si besoin | si besoin | si besoin | oui |

Une chore n'a pas de user story, mais garde le contexte et des critères d'acceptation vérifiables (« `docker compose up` démarre les 5 services »).

## Gabarit d'epic

```markdown
## Objectif

Une phrase : ce que l'utilisateur ou le projet peut faire une fois l'epic terminée.

## Valeur

Pourquoi maintenant, ce que l'epic débloque.

## Périmètre

**Inclus :**
- …

**Exclu :**
- … (et dans quelle epic cela vit)

## Tickets

- [ ] T-001 [Chore] …
- [ ] T-002 [Back] …

## Critères de fin d'epic

- [ ] Tous les tickets sont fermés
- [ ] Critère métier mesurable (« un nouvel utilisateur crée son compte et son organisation en moins de 2 minutes »)
- [ ] Version taguée et déployée
```

Une epic d'une version future peut rester succincte (objectif, valeur, périmètre) : ses tickets seront détaillés quand l'équipe la préparera.

## Gabarit de ticket

````markdown
## Contexte

Pourquoi ce ticket existe, en 2 à 4 phrases. Lien vers l'epic et le document de référence.

## User story

En tant que <rôle>, je veux <action> afin de <bénéfice>.

## Périmètre

**Couche :** Front | Back | Front + Back

**Inclus :**
- …

**Hors périmètre :**
- … (et le ticket qui le couvre, s'il existe)

## Règles métier

- RM-1 : …

## Rôles et permissions

| Action | owner | manager | viewer | Non connecté |
| --- | --- | --- | --- | --- |
| … | ✅ | ✅ | ❌ (403) | ❌ (401) |

Côté front : ce qui est masqué ou désactivé. Côté back : le refus et son code HTTP.

## Front

### Maquette

![Nom de l'écran](maquettes/nom-ecran.png)

Les annotations numérotées de la maquette renvoient à la liste « Comportements ».

### Écran et route

Route, accès (public ou connecté), point d'entrée dans la navigation.

### États

- Chargement : …
- Vide : …
- Erreur : …
- Succès : …

### Comportements

1. … (numéros identiques aux annotations de la maquette)

### Validation des champs

| Champ | Règle | Message |
| --- | --- | --- |

### Accessibilité

- Navigation clavier, libellés, focus, contraste.

## Back

### Endpoint

`POST /api/v1/...` — authentification : publique | JWT ; rôles : …

### Requête

```json
{ }
```

### Réponse

`201 Created`

```json
{ }
```

### Erreurs

| Statut | `type` (RFC 9457) | Cas |
| --- | --- | --- |

### Données

Entités ou champs créés ou modifiés, contraintes d'unicité, index. Pas de code.

## Critères d'acceptation

- [ ] **CA-1** — Étant donné …, quand …, alors ….
- [ ] **CA-2** — …

## Dépendances

- Bloqué par : T-… (raison)
- Bloque : T-…

## Définition de terminé

- [ ] Critères d'acceptation vérifiés
- [ ] Tests écrits (unitaires et, si pertinent, intégration ou e2e)
- [ ] Lint, types et CI au vert
- [ ] Documentation mise à jour (OpenAPI, README ou ADR si concerné)
- [ ] Revue de PR faite

## Questions ouvertes

- … (à lever avant de passer le ticket en « Ready »)
````

## Règles d'écriture par section

**Contexte.** Explique le problème, pas la solution. Le lecteur ne connaît pas la conversation qui a produit le ticket.

**User story.** Un seul rôle, une seule action. Deux « et » dans l'action signalent deux stories.

**Périmètre.** Le « Hors périmètre » évite le travail en trop et les débats en revue de PR. Renvoie au ticket qui couvre ce qui est exclu.

**Rôles et permissions.** Utilise les rôles réels du projet. Distingue 401 (non authentifié) et 403 (authentifié sans droit). Si une ressource appartient à une organisation, précise qu'un utilisateur d'une autre organisation reçoit 404, pour ne pas révéler son existence (ou la convention du projet).

**Front.** Décris ce que voit et fait l'utilisateur. Ne nomme ni composant ni librairie : c'est au développeur de choisir.

**Back.** Un endpoint par sous-section `### Endpoint` s'il y en a plusieurs, chacun avec sa requête, sa réponse et ses erreurs. Préfixe de version (`/api/v1`) et format d'erreur selon les conventions du projet (RFC 9457 par défaut). Les blocs `json` doivent être du JSON valide, sans commentaires, car le validateur les analyse.

**Critères d'acceptation.** Numérotés `CA-n`, au format Étant donné / Quand / Alors, en cases à cocher pour être suivis dans l'issue. Minimum : un cas nominal, un cas d'erreur, un cas de contrôle d'accès quand des rôles s'appliquent.

**Définition de terminé.** Reprends celle du projet si elle existe. Elle est commune à tous les tickets d'un même type.
