# Pubposter

Application web de gestion des annonces Leboncoin et Vinted.

## Configuration actuelle
- Front-end HTML/CSS/JavaScript.
- Supabase Auth pour les comptes e-mail / mot de passe.
- Données dans `public.profiles`, `public.clients` et `public.items`.
- Les données d'annonce sont stockées dans `items.data` (JSONB).
- Les crédits sont consommés côté serveur via RPC sécurisée.

## Déploiement
Le dépôt peut être publié avec GitHub Pages ou un hébergement statique. Le fichier `index.html` charge Supabase JS depuis jsDelivr.
Aucune clé `service_role` ou secrète ne doit être placée dans ce dépôt. La clé publishable est destinée au navigateur et la sécurité repose sur RLS.

## État fonctionnel
- Authentification et inscription Supabase : intégrées dans l'interface.
- Création, modification et consultation des annonces : intégrées.
- Copie du texte d'une annonce : intégrée.
- Rédaction IA : à connecter à une fonction serveur.
- Paiements : non activés.
- Publication directe automatique sur Leboncoin/Vinted : non implémentée ; l'utilisateur garde la validation manuelle.

## Base de données
Les migrations ajoutées dans `supabase/migrations` renforcent les droits d'exécution des fonctions et ajoutent les RPC de gestion des paramètres client et des crédits.
