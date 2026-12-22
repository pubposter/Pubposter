# Pubposter

Interface française pour aider les vendeurs à organiser leurs annonces Leboncoin et Vinted.

## Contenu
- `index.html` : page de présentation et espace vendeur responsive.
- `app.js` : authentification Supabase, gestion des annonces, comptes, crédits et tableau de bord.
- `admin.js` : recharge des crédits par un administrateur via une fonction SQL protégée.
- `supabase/migrations/` : fonctions SQL de sécurité, compteurs et administration.

## Supabase
Projet : `pqxhylezcjpymzsdzvrl` (région eu-west-1).

Tables utilisées :
- `profiles` : profil et rôle client/admin.
- `clients` : crédits, demandes de recharge, comptes plateformes et statistiques.
- `items` : annonces au format JSONB, liées à leur propriétaire.

RLS doit rester activé sur toutes ces tables. La création d'un compte Supabase Auth déclenche la création du profil et de la fiche client avec 10 crédits de bienvenue.

## Limites de cette version
- L’agent photo et l’amélioration de titre utilisent les fonctions Edge `listing-agent` et `rewrite-listing-title`.
- La réponse aux acheteurs utilise `buyer-reply` avec le secret serveur `OPENAI_API_KEY`.
- Les paiements en ligne ne sont pas encore reliés à Stripe ou à un autre prestataire.
- Pubposter prépare et organise les annonces ; l'utilisateur effectue lui-même la publication sur Leboncoin ou Vinted. Aucune publication automatique n'est revendiquée.

## Sécurité
Ne jamais ajouter de clé `service_role` ou `sb_secret_` au dépôt. La clé publishable présente dans le navigateur est publique par conception et doit toujours être accompagnée de politiques RLS correctes. Les recharges administrateur sont validées côté base par `pubposter_admin_add_credits`.

## Déploiement
Le site est une application statique. Il peut être hébergé sur GitHub Pages, Netlify ou Vercel. Configurer ensuite les URL de redirection autorisées dans Supabase Auth.
