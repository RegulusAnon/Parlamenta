# Parlamenta — Créateur de wikibox parlementaires fictives

[Português](../README.md) · [English](README.en.md) · [Русский](README.ru.md) · **Français** · [Español](README.es.md)

![Aperçu de l’éditeur](screenshot.png)

**Éditeur statique, autonome et multilingue** pour représenter des parlements, conseils et assemblées fictifs. Présentation inspirée des infobox de Wikipédia, sans affiliation avec Wikipédia ou la Fondation Wikimedia.

## Nouveauté v3 : un point par siège parlementaire

L’hémicycle dessine désormais **exactement un cercle coloré par siège**, avec le total au centre, un résumé facultatif des structures de premier niveau et une légende. Choisissez **Diagramme → Hémicycle** (ou **Les deux**), puis réglez les rangées (0 = automatique), le rayon des points, l’ordre des couleurs et l’affichage du total, de la structure et de la légende dans **Projection de l’hémicycle**.

Le bouton **Exemple de 594 sièges** charge le Congrès fictif de Lyria : **81 sièges au Sénat** et **513 à la Chambre fédérale**, soit **594 points**. Utilisez **Télécharger PNG** pour la boîte complète ou **PNG de l’hémicycle seul** pour le graphique et la légende. Les deux exports fonctionnent **hors ligne** en résolution **3×**. Un exemple JSON est disponible : `examples/lyria-594.json`.

Le SVG est généré localement, sans dépendance externe, pour **jusqu’à 20 000 sièges individuels**. Au-delà, la barre proportionnelle remplace les points pour éviter de ralentir le navigateur. Élargissez la boîte pour les grandes assemblées. Les réglages sont conservés dans le JSON et le navigateur.

## Utilisation locale

1. Téléchargez ou clonez le dépôt.
2. Ouvrez `index.html` dans Chrome, Firefox, Edge ou Safari.
3. Modifiez les partis, fédérations, groupes, couleurs, sigles et sièges. L’aperçu se met à jour immédiatement.

**Aucun serveur, Node, npm, Python, installation ou accès à Internet n’est nécessaire.** Les cinq langues de l’interface sont le portugais, l’anglais, le russe, le français et l’espagnol.

## Publication sur GitHub Pages

1. Créez un dépôt GitHub, par exemple `parlamenta-fictional-wikibox`.
2. Déposez les fichiers **décompressés**, en conservant `index.html` et `assets/` à la racine (GitHub : **Add file → Upload files**), ou utilisez Git :
   ```bash
   git clone https://github.com/YOUR_USERNAME/parlamenta-fictional-wikibox.git
   cd parlamenta-fictional-wikibox
   # Copiez les fichiers du projet ici si nécessaire
   git add .
   git commit -m "Add fictional parliament editor"
   git push -u origin main
   ```
3. Ouvrez **Settings → Pages** dans le dépôt.
4. Sous **Build and deployment → Source**, sélectionnez **Deploy from a branch**.
5. Choisissez **main**, **/(root)**, puis **Save**.
6. L’adresse du site sera `https://YOUR_USERNAME.github.io/parlamenta-fictional-wikibox/` après le déploiement.

Aucune API, aucun backend ni workflow Actions ne sont nécessaires. Le fichier `.nojekyll` est inclus.

## Fonctionnalités

- Partis, fédérations, coalitions, blocs parlementaires et indépendants, imbriqués sur plusieurs niveaux, sans limite fixe d’éléments dans l’éditeur.
- Nom, sigle, sélecteur de couleur et HEX, sièges, type, alignement, groupe parent ; ajout, suppression, ordre et repli des groupes.
- Gouvernement, opposition, indépendants, autres, ou alignement hérité d’un groupe.
- Vues : hiérarchie complète, partis individuels, groupes principaux et camps politiques.
- Barre proportionnelle, hémicycle à sièges individuels (jusqu’à 20 000) ou les deux. La barre n’a pas cette limite.
- Agrégation sans double comptage : le total d’un groupe avec enfants est calculé ; un groupe vide peut posséder ses propres sièges. Une capacité officielle peut afficher les sièges vacants.
- Sauvegarde automatique locale, JSON, HTML/CSS autonome, PNG 3× hors ligne (selon les limites du navigateur), tableau MediaWiki et copie HTML.
- Interface adaptée aux mobiles, cinq langues, licence MIT.

## Exemples fictifs

**Assemblée de la Fédération d’Aurora** (par défaut) : Pacte d’Aurora — 130 sièges, Front du renouveau — 94, Banc libre — 16 ; total 240. Démontre l’imbrication bloc → coalition → fédération → parti.

**Conseil de la République de Nereida :** importez `examples/nereida.json` via **Importer JSON**.

Les sièges des groupes ayant des enfants sont calculés automatiquement. Ajouter le premier enfant remet les sièges directs du parent à zéro, afin d’éviter les doubles comptes. Le sélecteur de parent empêche les cycles.

## Exportations et Wikipédia

**JSON** restaure les données et la langue. **HTML** produit une page autonome avec CSS intégré. **PNG** est généré localement avec Canvas. Le **wikicode** produit un tableau MediaWiki `wikitable` modifiable, **pas un modèle officiel de Wikipédia**. Les articles Wikipédia n’acceptent pas de HTML/CSS/JavaScript arbitraire ; vérifiez les règles du wiki cible. Pour très grand nombre de lignes, utilisez l’export HTML plutôt que PNG.

## Développement et confidentialité

Sources : `assets/core.js`, `assets/app.js`, `assets/export.js`, `assets/i18n.js`, `assets/style.css`. Aucune dépendance externe. Tests facultatifs : `node tests/core.test.js` (Node n’est pas requis pour utiliser le site). Les données restent dans le `localStorage` du navigateur et ne sont jamais transmises à un serveur.

Licence **MIT**. Réservé aux scénarios hypothétiques ou fictifs.

**Style classique :** fond `#f8f9fa`, bordure `#a2a9b1`, fond de barre `#cccccc`, contour `#aaa` et largeur d’environ `22em`. Vous pouvez personnaliser la couleur d’en-tête et la largeur des barres individuelles (100 px par défaut). Le PNG utilise le même HTML/CSS que l’aperçu, rendu localement en résolution 3× par SVG/Canvas, avec une solution de repli Canvas. Aucun réseau requis.


**Powered by Patheon Team**
