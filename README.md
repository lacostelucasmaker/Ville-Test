# Ma Place Voreppe

Prototype non officiel d'application pour la ville de Voreppe. Ce n'est pas un service de la mairie.

- Nom de l'appli : « Ma Place » suivi de la commune. Il se règle à un seul endroit, `name` dans `manifest.webmanifest`. L'accueil, les titres et l'icône installée le reprennent. Le reste de l'appli (contenus, carte, météo) reste propre à Voreppe.
- Site statique publié par GitHub Pages : https://lacostelucasmaker.github.io/Ville-Test/
- Infos relevées sur [voreppe.fr](https://www.voreppe.fr), à la date affichée en haut de l'appli. Relevé automatique chaque matin vers 5 h ou 6 h par `.github/workflows/contenu.yml`, second essai plus tard si le premier échoue. Le résultat va dans la branche `contenu`, que l'appli lit. Au moindre doute (site injoignable, pages perdues), rien n'est publié : le relevé de la veille reste, l'exécution passe en rouge dans l'onglet Actions et l'appli affiche « mise à jour en retard » au bout de deux jours.
- `contenu.json`, à la racine, sert de secours et de référence pour les portables : un numéro 06 ou 07 absent de ce fichier n'est pas repris, l'appli renvoie à voreppe.fr. Thèmes, pages ignorées et numéros utiles : `.github/robot/reglages.json`.
- « Info flash » de l'accueil : son texte est dans `info-flash.txt`, à modifier directement sur GitHub. Elle disparaît seule après sa date de fin. Inutile de changer `sw.js` pour ce fichier. Tant qu'une info flash dont le titre commence par « Vigilance jaune / orange / rouge » est affichée, le bandeau météo automatique disparaît, sauf si la vigilance officielle est plus grave.
- Météo : prévisions [Open-Meteo](https://open-meteo.com/) (CC BY 4.0, offre gratuite réservée à un usage non commercial). Vigilance de l'Isère : Météo-France, via le flux public [MeteoAlarm](https://meteoalarm.org/), relevée toutes les 30 minutes environ par `.github/workflows/vigilance.yml` et rangée dans la branche `donnees`. Aucune clé. GitHub suspend ce robot après 60 jours sans activité sur le dépôt : le relancer dans l'onglet Actions.
- Vœux 2027 : animation de l'accueil du 1er au 3 janvier 2027 inclus, arrêt automatique. Aperçu : ajouter `?apercu=voeux` à l'adresse. Dates dans `VOEUX`, `app.js`.
- Notifications : choisies dans « Mon compte », calculées par le téléphone lui-même (`notifs.js`), sans serveur ni abonnement. Vérification à l'ouverture de l'appli, et de temps en temps appli fermée avec Chrome sur Android si l'appli est installée. Le téléphone choisit le moment : inadapté à une alerte urgente. Sources : `contenu.json`, `info-flash.txt`, vigilance orange et rouge. Les bons plans des commerçants restent une démonstration sur l'appareil.
- « Mon compte » est un espace local : données gardées dans le navigateur de l'appareil, jamais envoyées.
- Aucun compte en ligne, aucun serveur, aucun signalement envoyé.
- À chaque publication, changer le numéro de version dans `sw.js` pour vider l'ancienne copie des téléphones.
- `carte/` est une copie de la carte interactive de Voreppe, sans mode gestion. Elle ne suit pas toute seule les modifications de la carte d'origine.
- Sources de la carte : fonds et altitudes IGN (Géoplateforme), lieux et pistes © contributeurs OpenStreetMap, transports SNCF et Mobilités M, randonnées des offices de tourisme. Bibliothèques : Leaflet 1.9.4 (BSD-2-Clause) et Leaflet.markercluster 1.5.3 (MIT).
