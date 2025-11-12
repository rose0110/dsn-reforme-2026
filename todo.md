# TODO - Simulateur DSN Réforme Cotisations 2026

## Phase 1 : Planification
- [x] Initialiser le projet web avec fonctionnalités serveur, base de données et authentification
- [x] Créer le fichier todo.md

## Phase 2 : Base de données
- [x] Définir le schéma pour stocker les analyses DSN (table analyses, salariés, résultats)
- [x] Créer les migrations de base de données

## Phase 3 : Backend - Parser DSN et Calculs
- [x] Créer le parser DSN pour extraire les données (rémunération, SMIC ref, réductions)
- [x] Implémenter la logique de calcul de la réduction actuelle (2025)
- [x] Implémenter la formule de calcul de la RGDU 2026
- [x] Créer les procédures tRPC pour l'upload et le traitement des fichiers DSN
- [x] Créer les procédures tRPC pour récupérer les résultats d'analyse

## Phase 4 : Frontend - Interface Utilisateur
- [x] Créer la page d'accueil avec présentation de l'outil
- [x] Créer l'interface d'upload de fichiers DSN (multi-fichiers)
- [x] Créer l'interface de saisie de l'effectif de l'entreprise
- [x] Créer le tableau de résultats par salarié
- [x] Créer le tableau de synthèse globale (impact total)
- [x] Implémenter l'export des résultats en CSV
- [x] Créer la page d'historique des analyses

## Phase 5 : Tests et Finalisation
- [x] Tester avec des fichiers DSN réels
- [x] Vérifier la précision des calculs
- [x] Optimiser l'interface utilisateur
- [x] Ajouter la gestion d'erreurs (fichiers mal formés)

## Phase 6 : Déploiement
- [x] Créer un checkpoint final
- [x] Préparer la documentation utilisateur
