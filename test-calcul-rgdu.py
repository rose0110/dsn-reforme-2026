#!/usr/bin/env python3
"""
Script de test pour valider le calcul de la RGDU 2026
Basé sur les données réelles de la DSN d'ALIU Corinne
"""

import math

# Données du salarié (ALIU Corinne - octobre 2025)
remuneration_brute = 2629.43  # €
smic_reference = 1801.84      # €
taux_fnal = 0.10              # 0.10 ou 0.50

# Paramètres de calcul RGDU 2026
Tmin = 0.0200
P = 1.75

# Déterminer Tdelta en fonction du taux FNAL
if taux_fnal == 0.10:
    Tdelta = 0.3773  # Effectif < 50
else:
    Tdelta = 0.3813  # Effectif >= 50

print("=" * 60)
print("TEST DE CALCUL RGDU 2026")
print("=" * 60)
print()

print("DONNÉES DU SALARIÉ")
print("-" * 60)
print(f"Nom: ALIU Corinne")
print(f"Rémunération brute: {remuneration_brute:.2f} €")
print(f"SMIC de référence: {smic_reference:.2f} €")
print(f"Taux FNAL: {taux_fnal}")
print()

print("PARAMÈTRES DE CALCUL")
print("-" * 60)
print(f"Tmin: {Tmin}")
print(f"Tdelta: {Tdelta} (FNAL {taux_fnal})")
print(f"P (puissance): {P}")
print()

print("CALCUL ÉTAPE PAR ÉTAPE")
print("-" * 60)

# Étape 1: Calcul du ratio
ratio = (3 * smic_reference) / remuneration_brute
print(f"Étape 1 - Ratio:")
print(f"  (3 × {smic_reference:.2f}) / {remuneration_brute:.2f}")
print(f"  = {3 * smic_reference:.2f} / {remuneration_brute:.2f}")
print(f"  = {ratio:.4f}")
print()

# Étape 2: Calcul de la base
base = (1/2) * (ratio - 1)
print(f"Étape 2 - Base:")
print(f"  (1/2) × ({ratio:.4f} - 1)")
print(f"  = (1/2) × {ratio - 1:.4f}")
print(f"  = {base:.4f}")
print()

# Étape 3: Application de la puissance
base_puissance = math.pow(base, P)
print(f"Étape 3 - Application de la puissance P = {P}:")
print(f"  {base:.4f}^{P}")
print(f"  = {base_puissance:.4f}")
print()

# Étape 4: Calcul du coefficient
coefficient = Tmin + (Tdelta * base_puissance)
print(f"Étape 4 - Coefficient:")
print(f"  {Tmin} + ({Tdelta} × {base_puissance:.4f})")
print(f"  = {Tmin} + {Tdelta * base_puissance:.4f}")
print(f"  = {coefficient:.4f}")
print()

# Étape 5: Calcul de la réduction 2026
reduction_2026 = coefficient * remuneration_brute
print(f"Étape 5 - Réduction RGDU 2026:")
print(f"  {coefficient:.4f} × {remuneration_brute:.2f}")
print(f"  = {reduction_2026:.2f} €")
print()

print("=" * 60)
print("RÉSULTAT FINAL")
print("=" * 60)
print(f"Rémunération brute: {remuneration_brute:.2f} €")
print(f"Coefficient calculé: {coefficient:.4f} ({coefficient * 100:.2f}%)")
print(f"Réduction RGDU 2026: {reduction_2026:.2f} €")
print()

# Comparaison avec les réductions 2025
print("COMPARAISON AVEC 2025")
print("-" * 60)
reduction_ss = 109.61
reduction_retraite = 25.42
reduction_maladie = 160.09
reduction_af = 48.03
total_2025 = reduction_ss + reduction_retraite + reduction_maladie + reduction_af

print(f"Réduction Sécurité Sociale (018): {reduction_ss:.2f} €")
print(f"Réduction Retraite Comp. (106): {reduction_retraite:.2f} €")
print(f"Réduction Maladie (calculée): {reduction_maladie:.2f} €")
print(f"Réduction Allocations Familiales (calculée): {reduction_af:.2f} €")
print(f"Total 2025: {total_2025:.2f} €")
print()
print(f"Réduction 2026: {reduction_2026:.2f} €")
print()

impact = reduction_2026 - total_2025
if impact > 0:
    print(f"✅ GAIN pour l'employeur: +{impact:.2f} €")
else:
    print(f"❌ PERTE pour l'employeur: {impact:.2f} €")

print("=" * 60)
