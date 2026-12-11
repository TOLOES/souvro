---
paths:
  - "apps/web/**"
---

# Frontend Angular

- Composants standalone, zoneless, OnPush (défaut en v22). Aucun `NgModule`.
- `inject()` partout. `providedIn: 'root'` seulement pour les vrais singletons (auth, notifications).
- Templates en contrôle de flux natif : `@if`, `@for` avec `track`, `@switch`. Jamais `*ngIf` ni `*ngFor`.
- État d'une fonctionnalité : un store en signals (`signal`, `computed`, `httpResource`) fourni dans les `providers` de sa route. Pas de NgRx sans ADR.
- Aucun `subscribe()` manuel dans un composant : passe par `httpResource`, `toSignal` ou le store.
- Composants pages : injectent les stores. Composants de présentation : seulement `input()` et `output()`, aucun service métier.
- Intercepteurs et guards fonctionnels (`HttpInterceptorFn`, `CanActivateFn`).
- Formulaires en Signal Forms, avec les règles de validation de `packages/shared` quand c'est possible.
- Les droits affichés suivent le rôle (`owner`, `manager`, `viewer`), mais l'API reste la source de vérité : une 403 reçue malgré l'affichage s'affiche comme erreur.

## Organisation

| Dossier | Contenu | Règle |
| --- | --- | --- |
| `core/` | Auth, intercepteurs, erreurs globales, layout | Singletons chargés une fois |
| `shared/` | Composants UI de présentation | Aucun service métier injecté |
| `features/<nom>/` | Pages, composants, store et client API d'une fonctionnalité | Routes chargées à la demande |

## Accessibilité et style

- Menus, dialogues et onglets avec les primitives accessibles d'Angular Aria ou du CDK. Navigation clavier testée.
- Dialogues : titre annoncé, focus piégé, focus rendu à l'élément d'origine à la fermeture.
- Tailwind, avec les couleurs et typographies du design Souvro définies une seule fois en tokens. Pas de couleur en dur dans un composant.
- Les maquettes des tickets (image dans l'issue) sont la référence visuelle.

## Tests

- Vitest + TestBed sur le comportement visible (texte, rôles ARIA, interactions), pas sur l'implémentation.
- Un test par critère d'acceptation du ticket, nommé d'après lui (`CA-3 : un Lecteur ne voit pas le bouton d'invitation`).
