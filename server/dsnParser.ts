/**
 * Module de parsing des fichiers DSN (Déclaration Sociale Nominative)
 * Extrait les données de réduction des cotisations patronales
 * 
 * Format DSN réel : S21.G00.XX.YYY,'valeur'
 */

export interface SalarieData {
  nomSalarie: string;
  remunerationBrute: number; // En centimes - assiette de la réduction (S21.G00.81.003)
  smicReference: number; // En centimes
  reductionGenerale: number; // En centimes (code 018)
  reductionRetraiteComp: number; // En centimes (code 106)
  reductionMaladie: number; // En centimes (calculée à partir du code 075)
  reductionAllocationsFamiliales: number; // En centimes (calculée à partir du code 074)
  totalReductions: number; // En centimes = somme des 4 réductions
  reduction2026: number; // En centimes - RGDU 2026 calculée
  difference2026: number; // En centimes - Différence entre 2026 et 2025 (reduction2026 - totalReductions)
}

export interface EntrepriseInfo {
  siren: string;              // S21.G00.06.001
  nicSiege: string;           // S21.G00.06.002
  siret: string;              // SIREN + NIC
  raisonSociale: string;      // S21.G00.06.015
  codeApe: string;            // S21.G00.06.003
  adresse: {
    voie: string;             // S21.G00.06.007.001
    complement: string;       // S21.G00.06.007.002
    codePostal: string;       // S21.G00.06.007.003
    ville: string;            // S21.G00.06.007.004
    codePays: string;         // S21.G00.06.007.005
  };
}

export interface DSNParseResult {
  salaries: Map<string, SalarieData>;
  tauxFNAL: number | null; // 0.10 (< 50 salariés) ou 0.50 (>= 50 salariés)
  periode: string | null; // Format "MM-AAAA"
  nombreSalaries: number; // Nombre de salariés dans la DSN
  entreprise: EntrepriseInfo | null; // Informations sur l'entreprise
}

/**
 * Récupère le nom de l'entreprise via l'API Recherche d'Entreprises
 * @param siren SIREN de l'entreprise
 * @returns Nom de l'entreprise ou null si non trouvé
 */
async function fetchEntrepriseName(siren: string): Promise<string | null> {
  try {
    const response = await fetch(`https://recherche-entreprises.api.gouv.fr/search?q=${siren}`);
    if (!response.ok) {
      console.warn(`[API] Erreur lors de la recherche du SIREN ${siren}: ${response.status}`);
      return null;
    }
    
    const data = await response.json() as { results?: Array<{ nom_raison_sociale?: string }> };
    
    if (data.results && data.results.length > 0 && data.results[0].nom_raison_sociale) {
      return data.results[0].nom_raison_sociale;
    }
    
    return null;
  } catch (error) {
    console.warn(`[API] Exception lors de la recherche du SIREN ${siren}:`, error);
    return null;
  }
}

/**
 * Calcule la réduction RGDU 2026
 * @param remunerationBrute Rémunération brute en centimes
 * @param smicReference SMIC de référence en centimes
 * @param tauxFNAL Taux FNAL (0.10 ou 0.50)
 * @returns Montant de la réduction en centimes
 */
function calculerReduction2026(
  remunerationBrute: number,
  smicReference: number,
  tauxFNAL: number
): number {
  // Si pas de rémunération ou SMIC, pas de réduction
  if (remunerationBrute === 0 || smicReference === 0) {
    return 0;
  }

  // Paramètres officiels (Décret n°2025-887)
  const Tmin = 0.0200;
  const P = 1.75;
  
  // Tdelta dépend du taux FNAL (effectif)
  const Tdelta = tauxFNAL === 0.10 ? 0.3773 : 0.3813;

  // Seuil maximal : 3 SMIC (au-delà, pas de réduction)
  const seuilMax = smicReference * 3;
  if (remunerationBrute > seuilMax) {
    return 0;
  }

  // Conversion en euros pour le calcul
  const remunerationEuros = remunerationBrute / 100;
  const smicEuros = smicReference / 100;

  // Formule RGDU 2026
  // Coefficient = Tmin + {Tdelta × [(1/2) × (3 × SMIC / Rémunération - 1)]^P}
  
  const ratio = (3 * smicEuros) / remunerationEuros;
  const base = (1/2) * (ratio - 1);
  const basePuissance = Math.pow(base, P);
  const coefficient = Tmin + (Tdelta * basePuissance);

  // Le coefficient ne peut pas dépasser Tmin + Tdelta
  const coefficientMax = Tmin + Tdelta;
  const coefficientFinal = Math.min(coefficient, coefficientMax);

  // Calcul de la réduction
  const reductionEuros = coefficientFinal * remunerationEuros;
  
  // Vérifier si le résultat est valide (pas NaN, pas Infinity)
  if (!isFinite(reductionEuros) || isNaN(reductionEuros)) {
    return 0;
  }
  
  // Retour en centimes
  return Math.round(reductionEuros * 100);
}

/**
 * Parse une ligne DSN et extrait les informations pertinentes
 */
function parseDSNLine(line: string): { rubrique: string; value: string } | null {
  // Format DSN réel : S21.G00.51.013,'2629.43'
  // Les valeurs sont entre apostrophes simples
  const match = line.match(/^([^,]+),'([^']*)'/);
  if (!match) return null;
  
  return {
    rubrique: match[1].trim(),
    value: match[2].trim(),
  };
}

/**
 * Convertit une valeur monétaire en centimes
 */
function toEuroCentimes(value: string): number {
  const num = parseFloat(value.replace(',', '.'));
  return Math.round(num * 100);
}

/**
 * Parse le contenu d'un fichier DSN
 */
export async function parseDSN(content: string): Promise<DSNParseResult> {
  const lines = content.split('\n');
  const salaries = new Map<string, SalarieData>();
  
  let currentSalarieNIR: string | null = null;
  let currentNom: string = '';
  let currentPrenom: string = '';
  let currentRemuneration: number = 0;
  let currentSMIC: number = 0;
  let currentReduction018: number = 0;
  let currentReduction106: number = 0;
  let currentCotisationMaladie: number = 0; // Code 075
  let currentCotisationAF: number = 0; // Code 074
  
  let tauxFNAL: number | null = null;
  let periode: string | null = null;
  let currentCode049 = false; // Flag pour détecter le code FNAL (049)
  
  // Variables pour suivre le contexte des cotisations
  let lastCotisationCode: string | null = null;
  let lastAssiette: number = 0;
  
  // Variables pour les informations entreprise (Bloc S21.G00.06)
  let siren: string = '';
  let nicSiege: string = '';
  let raisonSociale: string = '';
  let codeApe: string = '';
  let adresseVoie: string = '';
  let adresseComplement: string = '';
  let adresseCodePostal: string = '';
  let adresseVille: string = '';
  let adresseCodePays: string = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const parsed = parseDSNLine(line);
    if (!parsed) continue;
    
    const { rubrique, value } = parsed;
    
    // Extraction de la période (S20.G00.05.005 = date du mois principal)
    if (rubrique === 'S20.G00.05.005') {
      // Format : DDMMAAAA (ex: 01102025)
      if (value.length === 8) {
        const mois = value.substring(2, 4);
        const annee = value.substring(4, 8);
        periode = `${mois}-${annee}`;
      }
    }
    
    // === EXTRACTION DES INFORMATIONS ENTREPRISE (Bloc S21.G00.06) ===
    
    // SIREN (S21.G00.06.001)
    if (rubrique === 'S21.G00.06.001') {
      siren = value;
    }
    
    // NIC du siège (S21.G00.06.002)
    if (rubrique === 'S21.G00.06.002') {
      nicSiege = value;
    }
    
    // Code APE (S21.G00.06.003)
    if (rubrique === 'S21.G00.06.003') {
      codeApe = value;
    }
    
    // Raison sociale (S10.G00.01.003 - déclarant principal)
    if (rubrique === 'S10.G00.01.003') {
      raisonSociale = value;
    }
    
    // Adresse - Voie (S21.G00.06.007.001 ou S21.G00.06.004)
    if (rubrique === 'S21.G00.06.007.001' || rubrique === 'S21.G00.06.004') {
      adresseVoie = value;
    }
    
    // Adresse - Complément (S21.G00.06.007.002)
    if (rubrique === 'S21.G00.06.007.002') {
      adresseComplement = value;
    }
    
    // Adresse - Code postal (S21.G00.06.007.003 ou S21.G00.06.005)
    if (rubrique === 'S21.G00.06.007.003' || rubrique === 'S21.G00.06.005') {
      adresseCodePostal = value;
    }
    
    // Adresse - Ville (S21.G00.06.007.004 ou S21.G00.06.006)
    if (rubrique === 'S21.G00.06.007.004' || rubrique === 'S21.G00.06.006') {
      adresseVille = value;
    }
    
    // Adresse - Code pays (S21.G00.06.007.005)
    if (rubrique === 'S21.G00.06.007.005') {
      adresseCodePays = value;
    }
    
    // Début d'un nouveau salarié (NIR)
    if (rubrique === 'S21.G00.30.001') {
      // Sauvegarder le salarié précédent si existant
      if (currentSalarieNIR && (currentNom || currentPrenom)) {
        const nomComplet = `${currentNom} ${currentPrenom}`.trim();
        const totalReductions = currentReduction018 + currentReduction106 + 
                               currentCotisationMaladie + currentCotisationAF;
        
        // Calculer la réduction 2026 (sera recalculée plus tard avec le bon taux FNAL)
        const reduction2026 = calculerReduction2026(
          currentRemuneration,
          currentSMIC,
          tauxFNAL || 0.10 // Valeur temporaire
        );
        
        // Calculer la différence entre 2026 et 2025
        const difference2026 = reduction2026 - totalReductions;
        
        salaries.set(currentSalarieNIR, {
          nomSalarie: nomComplet,
          remunerationBrute: currentRemuneration,
          smicReference: currentSMIC,
          reductionGenerale: currentReduction018,
          reductionRetraiteComp: currentReduction106,
          reductionMaladie: currentCotisationMaladie,
          reductionAllocationsFamiliales: currentCotisationAF,
          totalReductions,
          reduction2026,
          difference2026,
        });
      }
      
      // Réinitialiser pour le nouveau salarié
      currentSalarieNIR = value;
      currentNom = '';
      currentPrenom = '';
      currentRemuneration = 0;
      currentSMIC = 0;
      currentReduction018 = 0;
      currentReduction106 = 0;
      currentCotisationMaladie = 0;
      currentCotisationAF = 0;
      currentCode049 = false;
      lastCotisationCode = null;
      lastAssiette = 0;
    }
    
    // Nom du salarié
    if (rubrique === 'S21.G00.30.002') {
      currentNom = value;
    }
    
    // Prénom du salarié
    if (rubrique === 'S21.G00.30.004') {
      currentPrenom = value;
    }
    
    // SMIC de référence (S21.G00.79.004 pour type '01')
    if (rubrique === 'S21.G00.79.001' && value === '01') {
      // Le prochain S21.G00.79.004 sera le SMIC
      const nextLines = lines.slice(i + 1, i + 5);
      for (const nextLine of nextLines) {
        const nextParsed = parseDSNLine(nextLine);
        if (nextParsed && nextParsed.rubrique === 'S21.G00.79.004') {
          currentSMIC = toEuroCentimes(nextParsed.value);
          break;
        }
      }
    }
    
    // Code de cotisation (S21.G00.81.001)
    if (rubrique === 'S21.G00.81.001') {
      lastCotisationCode = value;
      currentCode049 = (value === '049'); // FNAL
    }
    
    // Assiette de cotisation (S21.G00.81.003)
    if (rubrique === 'S21.G00.81.003') {
      lastAssiette = toEuroCentimes(value);
      
      // Si on a un code de cotisation actif, on peut récupérer la rémunération
      if (lastCotisationCode === '018' || lastCotisationCode === '106' ||
          lastCotisationCode === '074' || lastCotisationCode === '075') {
        if (currentRemuneration === 0) {
          currentRemuneration = lastAssiette;
        }
      }
    }
    
    // Montant de cotisation (S21.G00.81.004)
    if (rubrique === 'S21.G00.81.004') {
      const montant = toEuroCentimes(value);
      
      // Réduction générale (code 018)
      if (lastCotisationCode === '018') {
        currentReduction018 = Math.abs(montant);
      }
      
      // Réduction retraite complémentaire (code 106)
      if (lastCotisationCode === '106') {
        currentReduction106 = Math.abs(montant);
      }
      
      // Cotisation maladie (code 075) - pour calculer la réduction
      if (lastCotisationCode === '075') {
        const cotisationMaladie = Math.abs(montant);
        // Calculer le taux appliqué
        if (lastAssiette > 0) {
          const tauxApplique = cotisationMaladie / lastAssiette;
          // Si taux ≈ 7% (0.07), c'est le taux réduit
          if (tauxApplique >= 0.065 && tauxApplique <= 0.075) {
            // Réduction = Assiette × 6%
            currentCotisationMaladie = Math.round(lastAssiette * 0.06);
          }
        }
      }
      
      // Cotisation allocations familiales (code 074) - pour calculer la réduction
      if (lastCotisationCode === '074') {
        const cotisationAF = Math.abs(montant);
        // Calculer le taux appliqué
        if (lastAssiette > 0) {
          const tauxApplique = cotisationAF / lastAssiette;
          // Si taux ≈ 3.45% (0.0345), c'est le taux réduit
          if (tauxApplique >= 0.030 && tauxApplique <= 0.040) {
            // Réduction = Assiette × 1.8%
            currentCotisationAF = Math.round(lastAssiette * 0.018);
          }
        }
      }
    }
    
    // Taux FNAL (S21.G00.81.007 pour code 049)
    if (rubrique === 'S21.G00.81.007' && currentCode049) {
      const taux = parseFloat(value.replace(',', '.'));
      if (taux === 0.10 || taux === 0.50) {
        tauxFNAL = taux;
      }
      currentCode049 = false;
    }
  }
  
  // Sauvegarder le dernier salarié
  if (currentSalarieNIR && (currentNom || currentPrenom)) {
    const nomComplet = `${currentNom} ${currentPrenom}`.trim();
    const totalReductions = currentReduction018 + currentReduction106 + 
                           currentCotisationMaladie + currentCotisationAF;
    
    // Calculer la réduction 2026
    const reduction2026 = calculerReduction2026(
      currentRemuneration,
      currentSMIC,
      tauxFNAL || 0.10
    );
    
    // Calculer la différence entre 2026 et 2025
    const difference2026 = reduction2026 - totalReductions;
    
    salaries.set(currentSalarieNIR, {
      nomSalarie: nomComplet,
      remunerationBrute: currentRemuneration,
      smicReference: currentSMIC,
      reductionGenerale: currentReduction018,
      reductionRetraiteComp: currentReduction106,
      reductionMaladie: currentCotisationMaladie,
      reductionAllocationsFamiliales: currentCotisationAF,
      totalReductions,
      reduction2026,
      difference2026,
    });
  }
  
  // Construire l'objet entreprise
  let finalRaisonSociale = raisonSociale;
  
  // Si la raison sociale n'a pas ete trouvee, essayer de la recuperer via l'API
  if (siren && !finalRaisonSociale) {
    const apiName = await fetchEntrepriseName(siren);
    if (apiName) {
      finalRaisonSociale = apiName;
    }
  }
  
  const entreprise: EntrepriseInfo | null = siren ? {
    siren,
    nicSiege,
    siret: siren + nicSiege,
    raisonSociale: finalRaisonSociale,
    codeApe,
    adresse: {
      voie: adresseVoie,
      complement: adresseComplement,
      codePostal: adresseCodePostal,
      ville: adresseVille,
      codePays: adresseCodePays,
    },
  } : null;
  
  return {
    salaries,
    tauxFNAL,
    periode,
    nombreSalaries: salaries.size,
    entreprise,
  };
}

/**
 * Agrège les données de plusieurs DSN
 * Additionne les valeurs pour chaque salarié présent dans plusieurs DSN
 * Utilise le taux FNAL de la dernière DSN pour recalculer toutes les réductions 2026
 */
export function aggregateDSNData(dsnResults: DSNParseResult[]): DSNParseResult {
  const aggregatedSalaries = new Map<string, SalarieData>();
  
  // Trier les DSN par période (plus récente en premier)
  const sortedResults = [...dsnResults].sort((a, b) => {
    if (!a.periode || !b.periode) return 0;
    return b.periode.localeCompare(a.periode);
  });
  
  // Utiliser le taux FNAL de la dernière DSN (la plus récente)
  const tauxFNALFinal = sortedResults[0]?.tauxFNAL || 0.10;
  
  // Agréger les données de tous les salariés
  for (const result of dsnResults) {
    for (const [nir, data] of Array.from(result.salaries)) {
      if (aggregatedSalaries.has(nir)) {
        const existing = aggregatedSalaries.get(nir)!;
        
        // Additionner les valeurs
        aggregatedSalaries.set(nir, {
          nomSalarie: existing.nomSalarie,
          remunerationBrute: existing.remunerationBrute + data.remunerationBrute,
          smicReference: existing.smicReference + data.smicReference,
          reductionGenerale: existing.reductionGenerale + data.reductionGenerale,
          reductionRetraiteComp: existing.reductionRetraiteComp + data.reductionRetraiteComp,
          reductionMaladie: existing.reductionMaladie + data.reductionMaladie,
          reductionAllocationsFamiliales: existing.reductionAllocationsFamiliales + data.reductionAllocationsFamiliales,
          totalReductions: existing.totalReductions + data.totalReductions,
          reduction2026: 0, // Sera recalculé
          difference2026: 0, // Sera recalculé
        });
      } else {
        aggregatedSalaries.set(nir, { ...data, reduction2026: 0, difference2026: 0 });
      }
    }
  }
  
  // Recalculer toutes les réductions 2026 avec le taux FNAL final
  for (const [nir, data] of Array.from(aggregatedSalaries)) {
    const reduction2026 = calculerReduction2026(
      data.remunerationBrute,
      data.smicReference,
      tauxFNALFinal
    );
    
    // Recalculer la différence entre 2026 et 2025
    const difference2026 = reduction2026 - data.totalReductions;
    
    aggregatedSalaries.set(nir, {
      ...data,
      reduction2026,
      difference2026,
    });
  }
  
  // Utiliser les informations entreprise de la première DSN (la plus récente)
  const entreprise = sortedResults[0]?.entreprise || null;
  
  return {
    salaries: aggregatedSalaries,
    tauxFNAL: tauxFNALFinal,
    periode: 'TOTAL',
    nombreSalaries: aggregatedSalaries.size,
    entreprise,
  };
}
