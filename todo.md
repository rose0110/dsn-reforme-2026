# TODO - Outil d'Extraction DSN (Étape 1 : Visualisation)

## Objectif
Créer un outil qui extrait les données DSN et les affiche par onglet (un onglet par fichier DSN uploadé).
**Pas de calculs pour l'instant - juste l'extraction et la visualisation.**

## Phase 1 : Parser DSN simplifié
- [x] Extraire nom et prénom du salarié
- [x] Extraire rémunération brute (S21.G00.81.003)
- [x] Extraire SMIC de référence (S21.G00.79.004)
- [x] Extraire réduction générale (code 018)
- [x] Extraire réduction retraite complémentaire (code 106)
- [x] Extraire réduction maladie (calculée à partir du code 075)
- [x] Extraire réduction allocations familiales (calculée à partir du code 074)
- [x] Extraire taux FNAL (S21.G00.23.003)
- [x] Nettoyer le code - supprimer les calculs de réforme 2026
- [x] Supprimer les fichiers de test

## Phase 2 : Interface d'upload et onglets
- [x] Créer une page d'upload pour 1 ou plusieurs fichiers DSN
- [x] Créer un onglet par fichier DSN uploadé
- [x] Afficher le nom du fichier et la période dans l'onglet
- [x] Afficher le taux FNAL en haut de chaque onglet

## Phase 3 : Affichage du récapitulatif par salarié
- [x] Créer un tableau avec les colonnes : Nom, Prénom, Rémunération, SMIC, Réd. Générale, Réd. Retraite, Réd. Maladie, Réd. AF
- [x] Afficher tous les salariés du fichier DSN
- [x] Permettre le tri et la recherche

## Phase 4 : Corrections suite à validation
- [x] Extraire le taux FNAL depuis le code CTP 332 (S21.G00.23.001)
- [x] Ajouter colonne "Total Réductions" = Réd. Générale + Réd. Retraite + Réd. Maladie + Réd. AF
- [x] Tester avec le fichier DSN réel
- [x] Valider l'extraction complète

## Phase 5 : Corrections finales validées
- [x] Corriger l'extraction du taux FNAL (S21.G00.81.007 pour code 049)
- [x] Afficher la période de la DSN au lieu du nom de fichier
- [x] Créer un onglet "TOTAL" par défaut avec la somme de toutes les DSN
- [x] Créer un onglet par DSN pour le détail mois par mois

## Phase 6 : Correction période de paie
- [x] Analyser le fichier DSN pour trouver la bonne rubrique de période
- [x] Corriger l'extraction de la période (S20.G00.05.005, format MM-AAAA)
- [x] Tester avec le fichier DSN réel

## Phase 7 : Tri des onglets par date
- [x] Trier les onglets DSN par date (du plus récent au plus ancien)

## ÉTAPE 2 : Validation formule RGDU 2026

### Phase 1 : Recherche de la formule officielle
- [x] Chercher la formule RGDU 2026 dans le PLFSS 2026
- [x] Chercher les paramètres (Tmin, Tdelta, P) sur Boss.gouv
- [x] Vérifier les sources officielles (Décret n°2025-887, Baker Tilly)
- [x] Identifier les différences avec la formule 2025

### Phase 2 : Validation avec l'utilisateur
- [ ] Présenter la formule trouvée
- [ ] Valider les paramètres
- [ ] Valider les seuils de rémunération
- [ ] Valider les cas particuliers (effectif < 50 vs ≥ 50)

### Phase 3 : Documentation
- [ ] Documenter la formule complète
- [ ] Documenter les paramètres et leur source
- [ ] Documenter les cas d'usage
- [ ] Créer des exemples de calcul

### Phase 2.1 : Test de calcul détaillé
- [x] Extraire les données d'un salarié du fichier DSN réel
- [x] Calculer le coefficient 2026 étape par étape
- [x] Calculer la réduction 2026
- [ ] Valider le résultat avec l'utilisateur

### Phase 2.2 : Implémentation du calcul RGDU 2026
- [x] Ajouter la fonction de calcul RGDU 2026 dans le parser
- [x] Ajouter le champ reduction2026 dans l'interface SalarieData
- [x] Utiliser le taux FNAL de la dernière DSN pour tous les calculs
- [x] Ajouter la colonne "Réduction 2026" dans le tableau
- [x] Tester avec le fichier DSN réel

## ÉTAPE 3 : Extraction des informations d'identité de l'entreprise

### Phase 3.1 : Identification des rubriques DSN
- [x] Rechercher les rubriques DSN pour l'identité entreprise (Bloc S21.G00.06)
- [x] Documenter les rubriques dans RUBRIQUES_IDENTITE_ENTREPRISE.md
- [x] Créer l'interface EntrepriseInfo dans dsnParser.ts

### Phase 3.2 : Extraction des données entreprise
- [x] Ajouter les variables pour stocker les informations entreprise
- [x] Extraire SIREN (S21.G00.06.001)
- [x] Extraire NIC du siège (S21.G00.06.002)
- [x] Extraire Code APE (S21.G00.06.003)
- [x] Extraire Raison sociale (S21.G00.06.015)
- [x] Extraire Adresse (S21.G00.06.007.001 à 005)
- [x] Construire l'objet entreprise dans parseDSN
- [x] Ajouter entreprise dans aggregateDSNData
- [ ] Tester l'extraction avec un fichier DSN réel
- [ ] Afficher les informations entreprise dans l'interface

### Phase 3.3 : Corrections et améliorations affichage
- [x] Corriger les NaN pour afficher 0 quand il n'y a pas de réduction
- [x] Ajouter une colonne "Différence 2026-2025" (Réduction 2026 - Total Réductions 2025)
- [ ] Tester l'affichage avec un fichier DSN réel

### Phase 3.4 : Réorganisation des colonnes et ajout du total
- [x] Réorganiser les colonnes : Nom, Prénom, Différence, Total 2025, Réd. 2026, puis détails
- [x] Ajouter une ligne TOTAL en bas du tableau avec les sommes
- [ ] Tester l'affichage

### Phase 4 : Refonte - Analyse dynamique interactive
- [ ] Supprimer le bouton de téléchargement de rapport
- [ ] Créer une section d'analyse dynamique après l'upload
- [ ] Ajouter des KPI cards avec couleurs (rouge/vert)
- [ ] Créer 2 onglets : "Résultat réel" et "Projection X mois"
- [ ] Ajouter graphiques mixtes (barres + camemberts)
- [ ] Afficher pourcentage de baisse/hausse de réduction
- [ ] Ajouter tableau détaillé des salariés
- [ ] Tester l'interface dynamique
### Phase 4.1 : Corrections des données
- [x] Dédupliquer les salariés par nom (agrégation)
- [x] Ajouter la ligne TOTAL en bas du tableau
- [ ] Tester avec les vrais fichiers DSN (9 mois)
- [ ] Vérifier le nombre de salariés (421 au lieu de 3789)
- [ ] Vérifier les graphiques affichent les bonnes sommes

### Phase 4.2 : Section détaillée des extractions
- [ ] Ajouter un bouton "Voir les détails des extractions"
- [ ] Créer une section dépliable avec onglets
- [ ] Onglet TOTAL avec données agrégées
- [ ] Onglets individuels pour chaque DSN (par mois)
- [ ] Ajouter tooltips au survol des "Réd. 2026" avec formule de calcul
- [ ] Tester l'affichage des détails

### Phase 4.3 : Réinitialisation et validation SIREN
- [x] Ajouter un bouton "Recommencer l'analyse" en haut à droite
- [x] Trier les DSN par date (ordre chronologique)
- [x] Valider que tous les fichiers DSN ont le même SIREN
- [x] Afficher une alerte bloquante si SIREN différents
- [ ] Tester avec des fichiers de différentes entreprises

### Phase 4.4 : Amélioration du message d'erreur SIREN
- [x] Remplacer l'alerte popup par une Card intégrée
- [x] Ajouter icône d'avertissement et fond coloré
- [x] Afficher les SIREN trouvés dans le message
- [x] Ajouter un bouton "Réessayer"

### Phase 4.5 : Message de confidentialité RGPD
- [x] Ajouter un message RGPD dans la zone d'upload
- [x] Icône cadenas et texte explicatif
- [x] Confirmer que les données ne sont pas stockées

### Phase 5 : Génération du rapport Word (payant)
- [x] Ajouter un bouton "Télécharger le rapport" en haut de l'analyse
- [ ] Installer la bibliothèque docx pour générer des fichiers Word
- [ ] Créer une procédure tRPC pour générer le rapport
- [ ] Structurer le document Word selon le plan validé
- [ ] Ajouter les informations entreprise (SIREN, raison sociale, adresse)
- [ ] Générer les graphiques (barres + courbe)
- [ ] Ajouter le top 10 des salariés les plus impactés
- [ ] Pour l'instant : message "Paiement requis" au clic
- [ ] Tester la génération du rapport

### Phase 5.1 : Corrections interface
- [x] Remplacer le popup du bouton rapport par une Card intégrée
- [x] Supprimer le graphique camembert
- [x] Ajouter un graphique en courbe comparative (2025 vs 2026 mois par mois)
- [x] Appliquer sur les 2 onglets (Réel + Projection)

### Phase 5.2 : Génération réelle du rapport Word
- [ ] Supprimer le message de paiement temporaire
- [ ] Créer une procédure tRPC `dsn.genererRapport`
- [ ] Générer le document Word avec docx
- [ ] Ajouter les sections : en-tête, infos entreprise, synthèse, graphiques, top 10, conclusion
- [ ] Télécharger le fichier .docx
- [ ] Tester la génération complète

### Phase 5.3 : Correction du bouton de téléchargement
- [ ] Remplacer l'alerte par l'appel réel à la procédure tRPC
- [ ] Implémenter le téléchargement automatique du fichier Word
- [ ] Tester la génération complète du rapport

### Phase 5.4 : Correction du hook useMutation
- [x] Déplacer useMutation au niveau du composant
- [x] Appeler mutateAsync dans le onClick

### Phase 5.5 : Corrections du rapport Word
- [x] Utiliser les données projetées sur 12 mois (pas les données réelles)
- [x] Appliquer le facteur de projection aux montants (totalReductions2025, totalReductions2026, difference)
- [x] Appliquer le facteur de projection au top 10 salariés
- [x] Intégrer les graphiques comme images dans le document Word
- [ ] Tester la génération avec projection

### Phase 5.6 : Corrections finales du rapport Word
- [ ] Ajouter le graphique en courbe (évolution mois par mois) dans le rapport
- [ ] Corriger l'extraction de la raison sociale (affiche "1597" au lieu du nom)
- [ ] Corriger l'extraction de l'adresse (affiche "Non renseignée" alors qu'elle existe)
- [ ] Tester avec les fichiers DSN réels
