# Maquettes des tickets front

Une maquette lève les ambiguïtés qu'un texte laisse ouvertes : disposition, libellés exacts, hiérarchie visuelle. Elle est de fidélité moyenne : vraie mise en page, couleurs du projet, vrais textes et données réalistes, sans viser le pixel près. Le développeur l'implémente avec le design system du projet.

## Étapes

1. **Partir de la base.** Copie `.claude/skills/po-souvro/assets/mockup-base.html` vers `backlog/maquettes/<ecran>.html`. Remplace les variables CSS de `:root` par les couleurs et la police du projet (cherche-les dans la config du design system, le CSS global ou la charte).
2. **Construire l'écran.** Reprends chaque élément décrit dans le ticket : titres, champs, boutons, messages, données d'exemple réalistes dans la langue du produit. Rien sur la maquette ne doit contredire le ticket.
3. **Annoter.** Place une pastille numérotée (`<span class="note">1</span>`) à côté de chaque élément interactif ou règle importante. Les numéros correspondent à la liste « Comportements » du ticket. Les pastilles ne doivent pas masquer un élément utile.
4. **Rendre en PNG.**

   ```bash
   python3 .claude/skills/po-souvro/scripts/render_mockup.py backlog/maquettes/<ecran>.html
   ```

   Le PNG est écrit à côté du HTML, en 1440 × 900 par défaut. Options : `--full-page` pour un écran plus haut que la fenêtre, `--width 390 --height 844` pour une vue mobile. Le script accepte plusieurs fichiers ou un dossier.
5. **Inspecter l'image.** Ouvre le PNG et vérifie : aucun texte coupé ni débordant, pastilles lisibles et bien placées, contenu conforme au ticket. Corrige le HTML et relance le rendu jusqu'à ce que ce soit propre.
6. **Référencer.** Ajoute le chemin dans `mockups` de l'en-tête et l'image dans la section `### Maquette` du ticket, avec un texte alternatif qui nomme l'écran.

À la publication, l'image est téléversée dans l'issue (voir [github-publishing.md](github-publishing.md)) : le lien local est remplacé par l'URL fournie par GitHub.

## États supplémentaires

Une seule maquette suffit en général : l'état principal de l'écran. Ajoute une seconde image seulement quand un autre état change fortement la mise en page (formulaire vide contre liste remplie, écran d'erreur bloquant). Les autres états restent décrits dans la section « États ».

## Écrans d'une même version

Quand plusieurs tickets partagent une structure (barre latérale, en-tête), garde exactement le même gabarit d'un écran à l'autre : c'est ce que fera l'application, et des maquettes incohérentes font douter de la cible.
