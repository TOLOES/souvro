---
paths:
  - "packages/shared/**"
---

# Paquet partagé

- TypeScript pur : aucun import d'Angular, de NestJS, de Prisma ni d'API du navigateur ou de Node. Le paquet doit compiler pour le front comme pour le back.
- Contenu attendu : schémas Zod des corps de requête et de réponse, types qui en sont déduits (`z.infer`), constantes métier partagées (rôles, types d'organisation).
- Un schéma Zod est la seule définition d'une règle de validation : le back valide avec, le front s'en sert pour ses formulaires.
- Toute modification d'un schéma touche le contrat d'API : vérifie l'issue du ticket et adapte les deux applications dans la même PR.
