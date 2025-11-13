# Test de Calcul RGDU 2026 - Détaillé

## Données extraites du fichier DSN réel

**Fichier** : DSN_DSN-mensuelle_Techteam-sas_32_employees_2025-10.dsn  
**Période** : 10-2025 (Octobre 2025)  
**Salarié test** : ALIU Corinne

### Données du salarié (octobre 2025)

| Donnée | Valeur | Source DSN |
|--------|--------|------------|
| **Nom** | ALIU | S21.G00.30.002 |
| **Prénom** | Corinne | S21.G00.30.004 |
| **Rémunération brute** | 2 629,43 € | S21.G00.81.003 |
| **SMIC de référence** | 1 801,84 € | S21.G00.79.004 |
| **Taux FNAL** | 0,10 | S21.G00.81.007 (code 049) |

### Paramètres de calcul

| Paramètre | Valeur | Justification |
|-----------|--------|---------------|
| **Tmin** | 0,0200 | Fixe (décret n°2025-887) |
| **Tdelta** | 0,3773 | FNAL 0,10 → effectif < 50 |
| **P** | 1,75 | Fixe (décret n°2025-887) |

## Calcul étape par étape

### Étape 1 : Calcul du ratio SMIC/Rémunération

```
Ratio = (3 × SMIC annuel) / Rémunération annuelle
```

**Conversion en annuel :**
- Rémunération mensuelle = 2 629,43 €
- SMIC mensuel = 1 801,84 €

**Pour le calcul, on utilise les valeurs mensuelles :**
```
Ratio = (3 × 1 801,84) / 2 629,43
      = 5 405,52 / 2 629,43
      = 2,0558
```

### Étape 2 : Calcul de la base du coefficient

```
Base = (1/2) × (Ratio - 1)
     = (1/2) × (2,0558 - 1)
     = (1/2) × 1,0558
     = 0,5279
```

### Étape 3 : Application de la puissance P = 1,75

```
Base^P = 0,5279^1,75
```

**Calcul de la puissance :**
```
0,5279^1,75 = 0,3269
```

### Étape 4 : Calcul du coefficient

```
Coefficient = Tmin + (Tdelta × Base^P)
            = 0,0200 + (0,3773 × 0,3269)
            = 0,0200 + 0,1233
            = 0,1433
```

### Étape 5 : Calcul de la réduction 2026

```
Réduction 2026 = Coefficient × Rémunération brute
               = 0,1433 × 2 629,43
               = 376,93 €
```

## Résultat final

| Élément | Valeur |
|---------|--------|
| **Rémunération brute** | 2 629,43 € |
| **Coefficient calculé** | 0,1433 (14,33%) |
| **Réduction RGDU 2026** | **376,93 €** |

## Comparaison avec les réductions 2025

**Réductions 2025 extraites de la DSN :**
- Réduction Sécurité Sociale (018) : 109,61 €
- Réduction Retraite Comp. (106) : 25,42 €
- Réduction Maladie (calculée) : 160,09 €
- Réduction Allocations Familiales (calculée) : 48,03 €
- **Total 2025 : 343,15 €**

**Impact de la réforme :**
```
Réduction 2026 - Réduction 2025 = 376,93 - 343,15 = +33,78 €
```

✅ **Avec la RGDU 2026, l'employeur économise 33,78 € de plus par mois pour ce salarié.**

## Validation

- [ ] Calcul validé par l'utilisateur
- [ ] Formule correcte
- [ ] Résultat cohérent
