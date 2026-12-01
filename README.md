# Kahootique

Un quiz multijoueur en temps réel qui marche comme Kahoot. L'animateur affiche un code PIN et un QR code, les joueurs le scannent avec leur téléphone, choisissent un pseudo et jouent.

## Fonctions

- **Rejoindre** : QR code ou code PIN à 6 chiffres sur la page d'accueil, puis un pseudo (unique dans la partie).
- **Créer un quiz** (`/create`) : QCM de 2 à 4 réponses (une ou plusieurs bonnes réponses) ou Vrai/Faux, chrono par question, points normaux, doublés ou sans points.
  - Si tu ne mets que la bonne réponse, **l'IA invente les fausses** (bouton 🤖, ou automatiquement à l'enregistrement).
  - **Génération IA** : tu donnes un thème et l'IA écrit tout le quiz.
  - **Ajout rapide** : une ligne par question, `Question ? | bonne | fausse | fausse`.
- **Partie rapide** sur `/host` : tu tapes un thème, l'IA génère le quiz et la partie démarre aussitôt.
- **Contrôles de l'animateur** : démarrer, suivant, pause/reprise, +10 s / −5 s, régler le temps restant, passer une question, revenir à la précédente, aller à n'importe quelle question (si tu rejoues une question, ses points sont recalculés, jamais comptés deux fois), changer le chrono d'une question ou de toutes les questions restantes, retirer un joueur, verrouiller la partie, enchaînement automatique, podium à tout moment, rejouer avec les mêmes joueurs.
  - Raccourcis clavier : Espace = suivant, P = pause, S = passer, Z = précédente.
- **Propositions des joueurs** : dans la salle d'attente, un joueur peut proposer une question depuis son téléphone. Si tu l'acceptes, elle est ajoutée à la fin du quiz (l'IA complète les fausses réponses qui manquent).
- **Télécommande** (`/remote`) : sur ton téléphone, tape le PIN de la partie puis clique « Autoriser » sur l'écran animateur. Tu y vois la bonne réponse en privé et qui n'a pas encore répondu.
- **Musique d'attente** : colle un lien YouTube (ou .mp3) dans les réglages de la partie.
- **Explications** : champ facultatif par question dans l'éditeur ; sinon bouton « 💡 Explication (IA) », générée une seule fois puis gardée en mémoire.
- **Points comme sur Kahoot** : jusqu'à 1000 points selon la rapidité, plus un bonus de série 🔥.
- **Reprise après coupure** : si un joueur ou l'animateur recharge sa page ou perd le réseau, il revient dans la partie avec son score.

## Installation sur le VPS (Ubuntu, depuis Moshi)

```bash
# 1. Récupérer le code
cd ~ && git clone https://github.com/licendro/kahootique.git && cd kahootique
npm install --omit=dev

# 2. Configurer (la même clé que pour Qr-code)
cp .env.example .env
nano .env              # colle ta clé ANTHROPIC_API_KEY, Ctrl+O pour enregistrer puis Ctrl+X

# 3. Lancer en continu avec pm2 (port 3020)
pm2 start server.js --name kahootique
pm2 save
```

### Sous-domaine en HTTPS (ex. quiz.jdev-hub.fr)

Ajoute un enregistrement DNS **A** `quiz` qui pointe vers l'IP du VPS, puis crée le fichier `/etc/nginx/sites-available/kahootique` :

```nginx
server {
    server_name quiz.jdev-hub.fr;
    location / {
        proxy_pass http://127.0.0.1:3020;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;     # indispensable pour le temps réel
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 3600s;
    }
}
```

```bash
ln -s /etc/nginx/sites-available/kahootique /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d quiz.jdev-hub.fr
```

### Mise à jour

```bash
cd ~/kahootique && git pull && npm install --omit=dev && pm2 restart kahootique
```

## Réglages (.env)

| Variable | Rôle |
|---|---|
| `PORT` | port du serveur (3020 par défaut) |
| `ANTHROPIC_API_KEY` | clé API Claude ; sans elle, tout marche sauf l'IA |
| `AI_MODEL` | modèle utilisé (`claude-haiku-5-5` par défaut, le moins cher) |
| `ADMIN_CODE` | code qui permet de modifier ou supprimer n'importe quel quiz |
| `PUBLIC_URL` | adresse du site utilisée dans le QR code (ex. `https://quiz.jdev-hub.fr`) |
| `REMOTE_CODE` | facultatif : code secret qui ouvre la télécommande sans validation sur l'écran |
| `MUSIC_URL` | musique d'attente par défaut (lien YouTube ou .mp3) |
| `AI_DAILY_MAX` | nombre max d'appels IA par jour (300 par défaut) |
| `PRATIQUE_OUVERTE` | `1` = épreuves pratiques (`/jeux`) ouvertes à tous ; sinon cadenas « Arrive bientôt » (accès test : `/jeux?beta=1`) |
| `MAX_PLAYERS` | joueurs max par partie (200 par défaut) |

Les quiz sont enregistrés dans `data/quizzes.json`. Les parties en cours sont en mémoire : un `pm2 restart` pendant une partie la coupe.

## Tests

`npm install && npm test` lance une partie simulée avec 30 joueurs et une IA factice (la vraie clé n'est pas utilisée).
