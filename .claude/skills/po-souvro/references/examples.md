# Exemples complets

## Sommaire

- Exemple 1 : ticket Back (annulation d'une réservation)
- Exemple 2 : ticket Front associé

Ces exemples viennent d'une application fictive de réservation de salles. Ils montrent le niveau de détail attendu ; adapte les rôles, les routes et les conventions au projet réel.

## Exemple 1 : ticket Back

````markdown
---
id: T-014
type: story
layer: back
title: "[Back] Annulation d'une réservation"
epic: E-03
priority: P1
size: S
estimate: 2
labels: [back, reservations, v0.3]
depends_on: [T-011]
mockups: []
github: null
---

## Contexte

Aujourd'hui une réservation ne peut pas être annulée : la salle reste bloquée et les membres écrivent au support. Ce ticket expose l'annulation côté API ; l'écran est couvert par T-015. Epic : E-03 Réservations.

## User story

En tant que membre d'une organisation, je veux annuler une réservation que j'ai faite afin de libérer la salle pour mes collègues.

## Périmètre

**Couche :** Back

**Inclus :**
- Annulation par l'auteur de la réservation ou par un admin de l'organisation
- Historisation de l'annulation (qui, quand)

**Hors périmètre :**
- Notification par email des participants (T-019)
- Annulation d'une série récurrente (epic E-05)

## Règles métier

- RM-1 : une réservation déjà commencée ne peut plus être annulée.
- RM-2 : une réservation annulée reste consultable avec le statut `cancelled`.
- RM-3 : annuler deux fois la même réservation renvoie le même résultat sans erreur (idempotence).

## Rôles et permissions

| Action | admin | member (auteur) | member (autre) | Non connecté |
| --- | --- | --- | --- | --- |
| Annuler une réservation | ✅ | ✅ | ❌ (403) | ❌ (401) |

Une réservation d'une autre organisation renvoie 404, pour ne pas révéler son existence.

## Back

### Endpoint

`POST /api/v1/reservations/{reservationId}/cancel` — authentification : JWT ; rôles : admin, ou member auteur de la réservation.

### Requête

```json
{
  "reason": "Réunion déplacée"
}
```

`reason` est optionnel, 200 caractères maximum.

### Réponse

`200 OK`

```json
{
  "id": "0193b5e2-7c41-7a2e-9f1d-3c5b8e6a2d10",
  "roomId": "0193b5e2-1a02-7f55-8b3e-6d4c2a9f1e07",
  "status": "cancelled",
  "startsAt": "2027-03-15T09:00:00Z",
  "endsAt": "2027-03-15T10:00:00Z",
  "cancelledAt": "2027-03-14T16:42:11Z",
  "cancelledBy": "0193b5e2-0c11-7b9a-a4d2-5e8f7c3b1a92",
  "cancellationReason": "Réunion déplacée"
}
```

### Erreurs

| Statut | `type` (RFC 9457) | Cas |
| --- | --- | --- |
| 400 | `/errors/validation` | `reason` dépasse 200 caractères |
| 401 | `/errors/unauthenticated` | jeton absent ou expiré |
| 403 | `/errors/forbidden` | member qui n'est pas l'auteur |
| 404 | `/errors/not-found` | réservation inexistante ou d'une autre organisation |
| 409 | `/errors/reservation-already-started` | RM-1 |

Exemple de corps d'erreur :

```json
{
  "type": "/errors/reservation-already-started",
  "title": "La réservation a déjà commencé",
  "status": 409,
  "detail": "Une réservation commencée ne peut plus être annulée.",
  "instance": "/api/v1/reservations/0193b5e2-7c41-7a2e-9f1d-3c5b8e6a2d10/cancel"
}
```

### Données

Ajout sur la réservation : `cancelledAt` (date, nullable), `cancelledBy` (utilisateur, nullable), `cancellationReason` (texte, nullable). Migration réversible.

## Critères d'acceptation

- [ ] **CA-1** — Étant donné une réservation future dont je suis l'auteur, quand j'appelle l'endpoint, alors je reçois 200 et le statut `cancelled`.
- [ ] **CA-2** — Étant donné une réservation déjà commencée, quand j'appelle l'endpoint, alors je reçois 409 et la réservation est inchangée.
- [ ] **CA-3** — Étant donné une réservation dont je ne suis pas l'auteur et un rôle member, quand j'appelle l'endpoint, alors je reçois 403.
- [ ] **CA-4** — Étant donné une réservation d'une autre organisation, quand j'appelle l'endpoint, alors je reçois 404.
- [ ] **CA-5** — Étant donné une réservation déjà annulée, quand j'appelle à nouveau l'endpoint, alors je reçois 200 avec les mêmes `cancelledAt` et `cancelledBy`.

## Dépendances

- Bloqué par : T-011 (création de réservation)
- Bloque : T-015 (bouton d'annulation), T-019 (notification)

## Définition de terminé

- [ ] Critères d'acceptation vérifiés
- [ ] Tests écrits : règles RM-1 à RM-3 en unitaire, CA-1 à CA-5 en intégration
- [ ] Lint, types et CI au vert
- [ ] Documentation OpenAPI à jour
- [ ] Revue de PR faite
````

## Exemple 2 : ticket Front

````markdown
---
id: T-015
type: story
layer: front
title: "[Front] Annuler une réservation depuis son détail"
epic: E-03
priority: P1
size: S
estimate: 2
labels: [front, reservations, v0.3]
depends_on: [T-014]
mockups: [maquettes/detail-reservation-annulation.png]
github: null
---

## Contexte

L'API d'annulation existe (T-014). Il manque le moyen de l'utiliser depuis l'interface : aujourd'hui le détail d'une réservation est en lecture seule. Epic : E-03 Réservations.

## User story

En tant que membre d'une organisation, je veux annuler une de mes réservations depuis son détail afin de libérer la salle sans contacter le support.

## Périmètre

**Couche :** Front

**Inclus :**
- Bouton d'annulation sur le détail d'une réservation
- Dialogue de confirmation avec motif facultatif
- Mise à jour de l'affichage après annulation

**Hors périmètre :**
- Annulation depuis la liste des réservations (amélioration future)

## Rôles et permissions

| Action | admin | member (auteur) | member (autre) |
| --- | --- | --- | --- |
| Voir le bouton « Annuler » | ✅ | ✅ | ❌ masqué |

Le back reste la source de vérité : si l'API répond 403 malgré l'affichage, l'erreur est montrée à l'utilisateur.

## Front

### Maquette

![Détail d'une réservation avec dialogue d'annulation](maquettes/detail-reservation-annulation.png)

### Écran et route

`/reservations/:id`, accès connecté, ouvert depuis l'agenda ou la liste « Mes réservations ».

### États

- Chargement : squelette du détail.
- Erreur de chargement : message « Réservation introuvable » et lien vers l'agenda.
- Réservation commencée ou annulée : bouton absent, badge de statut visible.
- Succès : badge « Annulée », toast « Réservation annulée », bouton retiré.

### Comportements

1. Le bouton « Annuler la réservation » ouvre un dialogue de confirmation.
2. Le motif est facultatif ; un compteur affiche les caractères restants sur 200.
3. « Confirmer l'annulation » appelle l'API ; le bouton passe en chargement et ne peut pas être cliqué deux fois.
4. En cas d'erreur 409, le dialogue affiche « Cette réservation a déjà commencé » et le détail est rechargé.
5. « Garder la réservation » ou Échap ferme le dialogue sans rien changer.

### Validation des champs

| Champ | Règle | Message |
| --- | --- | --- |
| Motif | 200 caractères maximum | « 200 caractères maximum » |

### Accessibilité

- Le focus va dans le dialogue à l'ouverture et revient sur le bouton à la fermeture.
- Le dialogue a un titre lu par les lecteurs d'écran.
- Le bouton de confirmation a un contraste suffisant (WCAG AA).

## Critères d'acceptation

- [ ] **CA-1** — Étant donné une réservation future dont je suis l'auteur, quand j'ouvre son détail, alors le bouton « Annuler la réservation » est visible.
- [ ] **CA-2** — Étant donné le dialogue ouvert, quand je confirme, alors le badge devient « Annulée » et un toast confirme l'annulation.
- [ ] **CA-3** — Étant donné une réservation dont je ne suis pas l'auteur avec le rôle member, quand j'ouvre son détail, alors le bouton est absent.
- [ ] **CA-4** — Étant donné que l'API répond 409, quand je confirme, alors le message d'erreur s'affiche dans le dialogue et le détail est rechargé.
- [ ] **CA-5** — Étant donné le dialogue ouvert, quand j'appuie sur Échap, alors il se ferme et la réservation est inchangée.

## Dépendances

- Bloqué par : T-014 (endpoint d'annulation)

## Définition de terminé

- [ ] Critères d'acceptation vérifiés
- [ ] Tests de composant sur CA-1 à CA-5
- [ ] Lint, types et CI au vert
- [ ] Revue de PR faite
````
