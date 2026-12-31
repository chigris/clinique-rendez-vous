# 🏥 Clinique du centre — Prise de rendez-vous en ligne

Application web statique (HTML, CSS, JavaScript) permettant aux patients de consulter les spécialités, choisir un médecin, réserver un créneau disponible et obtenir un ticket de confirmation imprimable.

🔗 **Démo en ligne :** https://clinique-rendez-vous.netlify.app/

## ✨ Fonctionnalités

- **Recherche & filtrage** des médecins par nom ou par spécialité (insensible aux accents).
- **Calendrier interactif** sur 3 mois affichant uniquement les jours de travail et créneaux disponibles.
- **Formulaire de réservation** avec validation des champs (téléphone marocain, e-mail, âge).
- **Ticket de confirmation** avec code unique (`RDV-YYYY-XXXXXX`), impression dédiée et annulation possible jusqu'à 24 h avant le rendez-vous.
- **Sauvegarde locale** des rendez-vous via `localStorage`.
- **Design responsive** adapté aux mobiles, tablettes et ordinateurs.

## 🛠️ Technologies utilisées

- HTML5
- CSS3 (Flexbox, Grid, variables CSS, média d'impression)
- JavaScript Vanilla (ES6+, routeur par hash, `localStorage`)

## 📁 Structure du projet

```text
.
├── index.html      # Structure principale de l'application
├── style.css       # Feuille de style et mise en page d'impression
├── app.js          # Logique métier, données et routeur client
└── img/            # Icônes des spécialités et illustrations
