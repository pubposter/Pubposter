# Pubposter

Application française pour organiser les annonces Leboncoin et Vinted.

## Architecture actuelle
- Projet Supabase : `pqxhylezcjpymzsdzvrl`.
- Tables existantes : `profiles`, `clients`, `items`, avec RLS activé.
- Authentification prévue avec Supabase Auth (e-mail + mot de passe).
- Les crédits sont consommés côté serveur par RPC.
- Les annonces sont stockées dans `public.items` au format JSONB, liées à leur propriétaire.

## État du dépôt
Le dépôt contient actuellement une page de démarrage et cette documentation. Le prototype historique (interface complète et communes françaises) est conservé dans l'archive utilisateur `Pubposter(1).zip`. Son intégration complète et ses tests de bout en bout restent à faire : le prototype dépendait des services Claude `db`, `user` et `sample`, qui doivent être remplacés par des adaptateurs autonomes.

## Publication sur les plateformes
Pubposter prépare les annonces, copie leur texte et ouvre les interfaces de dépôt. La publication automatique n'est pas disponible sans API officielle et autorisation des plateformes.

## Sécurité
Ne jamais ajouter de clé Supabase `service_role` ou `sb_secret_` au dépôt. La clé publishable peut être utilisée côté navigateur uniquement avec les règles RLS actives.
