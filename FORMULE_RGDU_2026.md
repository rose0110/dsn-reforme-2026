# Formule RGDU 2026 - Documentation Officielle

## Source
- Décret n°2025-887 du 4 septembre 2025
- Boss.gouv.fr (Bulletin officiel de la Sécurité sociale)
- Baker Tilly (analyse détaillée)

## Principe général

À compter du 1er janvier 2026, la **RGDU (Réduction Générale Dégressive Unifiée)** remplace :
1. La réduction générale des cotisations patronales (RGCP / ex-Fillon)
2. Le taux réduit de cotisation maladie (7% au lieu de 13%)
3. Le taux réduit de cotisation allocations familiales (3,45% au lieu de 5,25%)

## Formule de calcul

### Montant de la réduction
```
Montant RGDU = Coefficient × Rémunération brute assujettie
```

### Calcul du coefficient
```
Coefficient = Tmin + {Tdelta × [(1/2) × (3 × SMIC annuel / Rémunération annuelle brute - 1)]^P}
```

## Paramètres officiels

| Paramètre | Valeur (effectif < 50) | Valeur (effectif ≥ 50) | Description |
|-----------|------------------------|------------------------|-------------|
| **Tmin** | 0,0200 | 0,0200 | Exonération minimale (2%) |
| **Tdelta** | 0,3773 | 0,3813 | Part variable selon FNAL |
| **P** | 1,75 | 1,75 | Coefficient de puissance |
| **Coefficient max** | 0,3973 | 0,4013 | Au niveau du SMIC |

### Détails FNAL
- **Effectif < 50 salariés** : FNAL = 0,10% → Tdelta = 0,3773
- **Effectif ≥ 50 salariés** : FNAL = 0,50% → Tdelta = 0,3813

## Seuils et plafonds

- **Seuil minimal** : Applicable dès le SMIC
- **Seuil maximal** : 3 SMIC (au-delà, pas de réduction)
- **SMIC au 1er octobre 2025** : 11,88 €/h
- **3 SMIC annuel** : 64 864,80 € (5 405,52 € mensuels)

## Contraintes

1. Le coefficient ne peut pas dépasser **Tmin + Tdelta**
2. Au-delà de 3 SMIC, le coefficient = 0 (pas de réduction)
3. Le SMIC utilisé est celui **en vigueur** (évolutions en cours d'année)

## Exemples de calcul (effectif < 50)

### Exemple 1 : Salarié au SMIC (1 801,84 €)
```
Coefficient = 0,02 + (0,3773 × [(1/2) × (3 × 1801,84 / 1801,84 - 1)]^1,75)
            = 0,02 + (0,3773 × [(1/2) × (3 - 1)]^1,75)
            = 0,02 + (0,3773 × [1]^1,75)
            = 0,02 + 0,3773
            = 0,3973

Réduction = 0,3973 × 1 801,84 = 715,87 €
```

### Exemple 2 : Salarié à 2 100 €
```
Coefficient = 0,02 + (0,3773 × [(1/2) × (3 × 1801,84 / 2100 - 1)]^1,75)
            = 0,02 + (0,3773 × [(1/2) × (2,5741 - 1)]^1,75)
            = 0,02 + (0,3773 × [0,7871]^1,75)
            = 0,02 + (0,3773 × 0,6567)
            = 0,02 + 0,2481
            = 0,2681

Réduction = 0,2681 × 2 100 = 563,06 €
```

### Exemple 3 : Salarié à 5 000 €
```
Coefficient = 0,02 + (0,3773 × [(1/2) × (3 × 1801,84 / 5000 - 1)]^1,75)
            = 0,02 + (0,3773 × [(1/2) × (1,0811 - 1)]^1,75)
            = 0,02 + (0,3773 × [0,0406]^1,75)
            = 0,02 + (0,3773 × 0,0051)
            = 0,02 + 0,0019
            = 0,0214

Réduction = 0,0214 × 5 000 = 106,91 €
```

## Impact de la réforme

### Salaires proches du SMIC
- **Réductions similaires** entre 2025 et 2026
- Exemple : 1 801,84 € → 715,87 € (2026) vs 715,88 € (2025)

### Salaires moyens (2 100 €)
- **Réductions moins favorables** en 2026
- Exemple : 2 100 € → 563,06 € (2026) vs 580,46 € (2025)
- **Perte de 17,40 €**

### Salaires élevés (5 000 €)
- **Réductions plus favorables** en 2026
- Exemple : 5 000 € → 106,91 € (2026) vs 90 € (2025)
- **Gain de 16,91 €**

## Cas particuliers

### Intérimaires (hors CDI)
- Coefficient et plafond majorés par **1,1**

### Salariés affiliés à des caisses de congés payés (BTP, intermittents)
- Coefficient majoré par **100/90**

### Conducteurs routiers "marchandises"
- Paramètre d'ajustement **A** :
  - **45/35** pour "grands routiers" et "longues distances"
  - **40/35** pour "courtes distances"
- Si affiliés à une caisse de congés payés : majoration supplémentaire **100/90**

## Points d'attention

1. **Suppression des taux réduits** : Les cotisations maladie (13%) et allocations familiales (5,25%) s'appliquent désormais au taux plein
2. **Évolution du SMIC** : Toute revalorisation du SMIC impacte le coefficient
3. **Complexité de calcul** : La puissance 1,75 nécessite une calculatrice scientifique
4. **Mise à jour des logiciels de paie** : Obligatoire dès janvier 2026

## Validation

- [ ] Formule validée par l'utilisateur
- [ ] Paramètres validés (Tmin, Tdelta, P)
- [ ] Seuils validés (3 SMIC)
- [ ] Cas particuliers validés
