# Pubposter

Application web française pour organiser les annonces Leboncoin et Vinted.

## Dépôt
- `index.html` : interface de démarrage, inscription/connexion Supabase et gestion de base des annonces.
- `supabase/migrations/` : migrations de durcissement et fonctions SQL du projet.
- Projet Supabase associé : `pqxhylezcjpymzsdzvrl`.

## État
- Authentification e-mail/mot de passe Supabase.
- Création automatique du profil et du compte client à l'inscription (trigger existant).
- Données isolées par utilisateur via RLS.
- Enregistrement et modification des annonces dans `public.items`.
- Solde de crédits initial de 10 via le trigger d'inscription.

## À terminer avant ouverture commerciale
- Finaliser l'espace admin (gestion clients et crédits).
- Rebrancher la rédaction assistée via une Edge Function sécurisée.
- Ajouter stockage photo Supabase et paiements (Stripe).
- Tests complets des parcours et politiques RLS.
- Hébergement et domaine.

**Important :** l'application ne publie pas automatiquement sur Leboncoin ou Vinted. L'utilisateur garde la main sur la copie et la validation de ses annonces. Ne jamais placer de clé Supabase secrète/service-role dans le navigateur.
