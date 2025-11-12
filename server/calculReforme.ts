/**
 * Module de calcul de l'impact de la réforme des cotisations patronales 2026
 * Implémente la nouvelle formule RGDU (Réduction Générale Dégressive Unique)
 */

/**
 * Paramètres de la formule RGDU 2026
 * Source: Décret du 4 septembre 2025
 */
const PARAMETRES_2026 = {
  // Tmin : Assure une exonération minimale de 2%
  Tmin: 0.02,
  
  // Tdelta : Varie selon la contribution FNAL de l'entreprise
  // Pour entreprises < 50 salariés (FNAL 0.10%)
  TdeltaMoins50: 0.3091, // 0.3291 - 0.02
  
  // Pour entreprises >= 50 salariés (FNAL 0.50%)
  TdeltaPlus50: 0.3131, // 0.3331 - 0.02
  
  // P : Coefficient de puissance qui renforce la dégressivité
  P: 1.75,
  
  // Taux maximum (au niveau du SMIC)
  TmaxMoins50: 0.3291,
  TmaxPlus50: 0.3331,
};

/**
 * Calcule le coefficient de la RGDU 2026
 * Formule: Coefficient = Tmin + (Tdelta × [0.5 × (3 × SMIC / RAB − 1)]^P)
 */
export function calculerCoefficientRGDU2026(
  remunerationBrute: number, // En centimes
  smicReference: number, // En centimes
  effectifMoins50: boolean
): number {
  // Si la rémunération dépasse 3 SMIC, pas de réduction
  if (remunerationBrute > 3 * smicReference) {
    return 0;
  }
  
  // Si la rémunération est au niveau du SMIC ou en dessous, taux maximum
  if (remunerationBrute <= smicReference) {
    return effectifMoins50 ? PARAMETRES_2026.TmaxMoins50 : PARAMETRES_2026.TmaxPlus50;
  }
  
  const Tdelta = effectifMoins50 ? PARAMETRES_2026.TdeltaMoins50 : PARAMETRES_2026.TdeltaPlus50;
  
  // Calcul de la formule
  const ratio = (3 * smicReference) / remunerationBrute;
  const base = 0.5 * (ratio - 1);
  const coefficient = PARAMETRES_2026.Tmin + (Tdelta * Math.pow(base, PARAMETRES_2026.P));
  
  return Math.max(0, coefficient);
}

/**
 * Calcule la réduction RGDU 2026 pour un salarié
 */
export function calculerReduction2026(
  remunerationBrute: number, // En centimes
  smicReference: number, // En centimes
  effectifMoins50: boolean
): number {
  const coefficient = calculerCoefficientRGDU2026(remunerationBrute, smicReference, effectifMoins50);
  return Math.round(coefficient * remunerationBrute);
}

/**
 * Calcule la réduction totale actuelle (2025) pour un salarié
 */
export function calculerReduction2025(
  reductionGenerale: number,
  reductionMaladie: number,
  reductionAllocFam: number
): number {
  return reductionGenerale + reductionMaladie + reductionAllocFam;
}

/**
 * Calcule l'impact de la réforme pour un salarié
 */
export interface ImpactSalarie {
  nomSalarie: string;
  remunerationBrute: number; // En centimes
  smicReference: number; // En centimes
  reductionGenerale: number; // En centimes
  reductionMaladie: number; // En centimes
  reductionAllocFam: number; // En centimes
  totalReduction2025: number; // En centimes
  totalReduction2026: number; // En centimes
  impact: number; // En centimes (positif = économie, négatif = hausse de charges)
}

export function calculerImpactSalarie(
  nomSalarie: string,
  remunerationBrute: number,
  smicReference: number,
  reductionGenerale: number,
  reductionMaladie: number,
  reductionAllocFam: number,
  effectifMoins50: boolean
): ImpactSalarie {
  const totalReduction2025 = calculerReduction2025(reductionGenerale, reductionMaladie, reductionAllocFam);
  const totalReduction2026 = calculerReduction2026(remunerationBrute, smicReference, effectifMoins50);
  const impact = totalReduction2026 - totalReduction2025;
  
  return {
    nomSalarie,
    remunerationBrute,
    smicReference,
    reductionGenerale,
    reductionMaladie,
    reductionAllocFam,
    totalReduction2025,
    totalReduction2026,
    impact,
  };
}

/**
 * Calcule l'impact global pour une entreprise
 */
export interface ImpactGlobal {
  salaries: ImpactSalarie[];
  totalEconomie2025: number; // En centimes
  totalEconomie2026: number; // En centimes
  impactTotal: number; // En centimes
  nombreSalaries: number;
}

export function calculerImpactGlobal(
  salariesData: Array<{
    nomSalarie: string;
    remunerationBrute: number;
    smicReference: number;
    reductionGenerale: number;
    reductionMaladie: number;
    reductionAllocFam: number;
  }>,
  effectifMoins50: boolean
): ImpactGlobal {
  const salaries = salariesData.map(s =>
    calculerImpactSalarie(
      s.nomSalarie,
      s.remunerationBrute,
      s.smicReference,
      s.reductionGenerale,
      s.reductionMaladie,
      s.reductionAllocFam,
      effectifMoins50
    )
  );
  
  const totalEconomie2025 = salaries.reduce((sum, s) => sum + s.totalReduction2025, 0);
  const totalEconomie2026 = salaries.reduce((sum, s) => sum + s.totalReduction2026, 0);
  const impactTotal = totalEconomie2026 - totalEconomie2025;
  
  return {
    salaries,
    totalEconomie2025,
    totalEconomie2026,
    impactTotal,
    nombreSalaries: salaries.length,
  };
}
