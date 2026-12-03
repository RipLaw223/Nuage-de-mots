# Nuage de mots – mise en place

## Mise en ligne (recommandé : un lien public pour les élèves)
1. Créez un dépôt GitHub et mettez-y ce dossier.
2. Sur render.com : New > Web Service > choisissez le dépôt.
   Build Command : `npm install` · Start Command : `npm start` · offre Free.
3. Dans « Environment », ajoutez ANIMATOR_KEY = votre mot secret.
4. Render donne un lien (https://xxx.onrender.com). Ouvrez :
   https://xxx.onrender.com/animateur?cle=VOTRE_MOT_SECRET
5. Bouton « QR code » : projetez-le ou copiez le lien. Les élèves scannent, c'est tout.
(Ouvrez la page animateur 1 minute avant : le serveur gratuit met du temps à se réveiller.)

## Test sur votre ordinateur
`npm install` puis `ANIMATOR_KEY=monsecret npm start` (Windows : `$env:ANIMATOR_KEY="monsecret"; npm start`)
Les mots sont enregistrés dans data/mots.json.
