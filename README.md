
---

# 🚀 URL Shortener Backend

Ce projet est une API REST développée avec **NestJS** permettant de raccourcir des URLs, de générer des QR Codes associés et de sécuriser la navigation via l'API Google Safe Browsing.

---

## 🛠️ Installation et Démarrage

### Prérequis

* Node.js (v20+)
* npm (v10+)
* Redis (pour la mise en cache)
* Une base de données SQLite

### Étapes

1. **Cloner le dépôt :**
```bash
git clone https://github.com/GautierWiann/definitly-not-shortly-backend.git
cd definitly-not-shortly-backend

```


2. **Installer les dépendances :**
```bash
npm install

```


3. **Configuration :**
Créez un fichier `.env` à la racine en vous basant sur `.env.example` :
```env
REDIS_HOST="localhost"
REDIS_PORT="6379"
GOOGLE_API_KEY=votre_cle_api="AIzaSyCDvzZuRBRw0ragjOQnJEkyeH0LP3RB3hA"
FRONTEND=base_url_frontend="http://localhost:3000/"

```


4. **Lancer le serveur :**
* Mode développement : `npm run start:dev`



---

## 🏗️ Choix Techniques

* **Base de données :** TypeORM avec SQLite pour une gestion de base de données légère, sans serveur, idéale pour le développement rapide et le prototypage.
* **Performance :** Mise en cache des URLs et QR Codes via **Redis** (`@nestjs/cache-manager`) pour réduire la charge sur la base de données lors des redirections fréquentes.
* **Validation :** Utilisation de `class-validator` et `class-transformer` couplés à des pipes personnalisés pour garantir l'intégrité des données entrantes.
* **Internationalisation :** `nestjs-i18n` pour une gestion multilingue dynamique des messages d'erreur et des validations.
* **Sécurité :** La validation Safe Browsing est effectuée de manière synchrone lors de la création de l'URL pour garantir qu'aucun lien malveillant ne soit enregistré.
* **QR Code :** La génération est faite à la volée via la bibliothèque `qrcode`.
---

## 💡 Hypothèses et Raccourcis


* **QR Code :**En production haute charge, il serait préférable de générer ces images de manière asynchrone dans une file d'attente (BullMQ).
* **Alias :** Par défaut, un alias unique de 8 caractères est généré via `nanoid`. Si l'utilisateur personnalise son alias, aucune vérification de "sécurité" supplémentaire n'est faite au-delà de l'unicité en base de données.
* **Limitation :** Les décorateurs `@Throttle` sont configurés pour prévenir les abus de base, mais une limitation plus fine par IP pourrait être implémentée au niveau d'un proxy (Nginx/Cloudflare).

---

## 🧪 Tests

Pour lancer la suite de tests unitaires :

```bash
npm test

```

---