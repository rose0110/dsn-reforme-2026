# Simulateur DSN - Réforme Cotisations 2026

## 📋 Description

Outil de simulation permettant d'analyser l'impact financier de la réforme des cotisations patronales de 2026 sur votre entreprise. À partir de vos fichiers DSN, l'application calcule précisément la différence entre le système actuel (2025) et le nouveau système RGDU (Réduction Générale Dégressive Unique) qui entrera en vigueur le 1er janvier 2026.

## 🎯 Fonctionnalités

### ✅ Analyse DSN Multi-Fichiers
- Upload de un ou plusieurs fichiers DSN (format .txt ou .dsn)
- Analyse sur plusieurs mois pour une projection complète
- Extraction automatique des données : rémunérations, SMIC de référence, réductions actuelles

### 📊 Calculs Précis
- **Système 2025** : Agrégation des 3 réductions actuelles (Réduction Générale, Réduction Maladie, Réduction Allocations Familiales)
- **Système 2026** : Application de la formule officielle RGDU basée sur le décret du 4 septembre 2025
- **Impact** : Calcul de la différence pour chaque salarié et au global

### 📈 Visualisation des Résultats
- Tableau de synthèse avec impact total
- Détail par salarié avec badges visuels (Économie / Hausse / Neutre)
- Projection annuelle automatique
- Export des résultats en CSV

### 💾 Historique
- Sauvegarde de toutes vos analyses
- Accès rapide aux résultats précédents
- Comparaison possible entre différentes périodes

## 🔧 Utilisation

### 1. Connexion
Connectez-vous à l'application avec votre compte Manus.

### 2. Analyser vos DSN
1. Cliquez sur **"Nouvelle analyse"** ou **"Analyser mes DSN"**
2. Sélectionnez un ou plusieurs fichiers DSN (formats acceptés : .txt, .dsn)
3. Indiquez l'effectif de votre entreprise :
   - **Moins de 50 salariés** (taux FNAL 0,10%)
   - **50 salariés et plus** (taux FNAL 0,50%)
4. Cliquez sur **"Lancer l'analyse"**

### 3. Consulter les résultats
L'application affiche :
- **Économies 2025** : Total des réductions actuelles sur la période analysée
- **Économies 2026** : Total des réductions avec le nouveau système
- **Impact total** : Différence entre les deux (positif = économie, négatif = hausse de charges)
- **Détail par salarié** : Impact individuel pour chaque employé

### 4. Exporter les données
Cliquez sur **"Exporter CSV"** pour télécharger un fichier Excel/CSV contenant tous les détails de l'analyse.

## 📖 Comprendre la Réforme 2026

### Les changements clés

#### 1. Fusion des dispositifs
La réduction générale (ex-Fillon), la réduction maladie et la réduction allocations familiales fusionnent en une **Réduction Générale Dégressive Unique (RGDU)**.

#### 2. Extension du plafond
La réduction s'appliquera aux salaires **jusqu'à 3 SMIC** (contre 1,6 SMIC actuellement), avec une dégressivité renforcée.

#### 3. Nouvelle formule de calcul
```
Coefficient = Tmin + (Tdelta × [0,5 × (3 × SMIC / Rémunération − 1)]^P)
```
Avec :
- **Tmin** = 0,02 (exonération minimale de 2%)
- **Tdelta** = 0,3091 (< 50 salariés) ou 0,3131 (≥ 50 salariés)
- **P** = 1,75 (coefficient de dégressivité)

### Impact attendu

#### ✅ Gagnants potentiels
Les salaires **entre 1,9 et 3 SMIC** pourraient bénéficier d'économies de charges grâce à la nouvelle formule.

#### ⚠️ Vigilance requise
Les salaires **entre 1,6 et 1,9 SMIC** pourraient subir une hausse de charges. Une analyse s'impose.

#### ➖ Impact neutre
Les salaires **au niveau du SMIC** conservent un niveau de réduction similaire.

## 🔍 Données DSN Utilisées

L'application extrait les rubriques DSN suivantes :

| Rubrique | Description |
|----------|-------------|
| S20.G00.05.001 | Période de la déclaration (YYYY-MM) |
| S21.G00.30.001 | Nom de famille du salarié |
| S21.G00.30.002 | Prénom du salarié |
| S21.G00.51.013 | Rémunération brute non plafonnée |
| S21.G00.81.025 | SMIC de référence de la réduction générale |
| S21.G00.81.001 + S21.G00.81.004 | Codes et montants des cotisations individuelles |
| S21.G00.78.001 + S21.G00.78.003 | Code et taux FNAL |

### Codes de cotisation utilisés
- **051** : Réduction générale des cotisations patronales
- **027** : Réduction du taux de la cotisation d'assurance maladie
- **029** : Réduction du taux de la cotisation d'allocations familiales

## 🛡️ Sécurité et Confidentialité

- ✅ Authentification sécurisée via Manus OAuth
- ✅ Données stockées de manière chiffrée
- ✅ Accès restreint : chaque utilisateur ne voit que ses propres analyses
- ✅ Aucune transmission de données à des tiers

## 📞 Support

Pour toute question ou assistance, contactez-nous à [help.manus.im](https://help.manus.im)

## ⚖️ Mentions Légales

Cet outil de simulation est basé sur le décret du 4 septembre 2025 relatif à la réforme de la réduction générale des cotisations patronales. Les résultats fournis sont des estimations et ne constituent pas un conseil juridique ou fiscal. Pour une analyse personnalisée, consultez votre expert-comptable.

---

**Version** : 1.0.0  
**Dernière mise à jour** : Janvier 2026
