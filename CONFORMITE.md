# Conformité — DEAD GRID (jeux-zombie) — 18/12/2026

Retour arrière : `git checkout avant-conformite-2026-12` (tag sur le HEAD d'origine, 29b4ba1).

## Corrigé (branche conformite-2026-12)
- Mentions légales + confidentialité : `/mentions-legales.html`, lien discret dans l'écran de démarrage.
- Âge : « déconseillé aux moins de 16 ans » (horreur, violence, armes ; équivalent PEGI 16), affiché sur l'écran de démarrage et dans les mentions.
- Google Fonts supprimé : polices Chakra Petch et Share Tech Mono auto-hébergées (`/fonts`, licence OFL jointe).
- En-têtes de sécurité (vercel.json) : nosniff, Referrer-Policy, X-Frame-Options DENY, Permissions-Policy, HSTS, CSP en mode Report-Only (non testée en conditions réelles : à passer en application stricte après vérification).
- Aucune donnée collectée : seul le localStorage (meilleur score) reste, exempté de consentement ; mentionné.

## Reste à faire
- E-mail de contact : irkeedia.com@gmail.com (celui du site Irkeedia, aucun e-mail dans ce projet) : à confirmer par Mathieu.
- Dépôt GitHub PUBLIC : voir si Mathieu veut le passer en privé (non nécessaire légalement, aucun secret).
- Sons générés par code : aucune licence tierce.

## Déploiement
Production Vercel issue de Git (main). Voir le rapport du lot pour l'état.
