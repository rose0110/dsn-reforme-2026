/**
 * Module de parsing des fichiers DSN (Déclaration Sociale Nominative)
 * Extrait les données nécessaires pour calculer l'impact de la réforme 2026
 */

export interface SalarieData {
  nomSalarie: string;
  remunerationBrute: number; // En centimes
  smicReference: number; // En centimes
  reductionGenerale: number; // En centimes
  reductionMaladie: number; // En centimes
  reductionAllocFam: number; // En centimes
}

export interface DSNParseResult {
  salaries: Map<string, SalarieData>;
  tauxFNAL: number | null;
  periode: string | null; // Format "YYYY-MM"
}

/**
 * Parse une ligne DSN et extrait les informations pertinentes
 */
function parseDSNLine(line: string): { rubrique: string; value: string } | null {
  // Format DSN : chaque ligne commence par un code de rubrique (ex: S21.G00.51.013)
  // suivi d'une virgule et de la valeur
  const match = line.match(/^([^,]+),(.*)$/);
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
export function parseDSN(content: string): DSNParseResult {
  const lines = content.split('\n');
  const salaries = new Map<string, SalarieData>();
  
  let currentSalarieId: string | null = null;
  let currentSalarie: Partial<SalarieData> = {};
  let tauxFNAL: number | null = null;
  let periode: string | null = null;
  
  for (const line of lines) {
    const parsed = parseDSNLine(line);
    if (!parsed) continue;
    
    const { rubrique, value } = parsed;
    
    // Détection de la période (S20.G00.05.001 = Mois de la déclaration)
    if (rubrique === 'S20.G00.05.001') {
      periode = value; // Format attendu: "YYYY-MM"
    }
    
    // Détection du début d'un nouveau salarié (S21.G00.30.001 = Nom de famille)
    if (rubrique === 'S21.G00.30.001') {
      // Sauvegarder le salarié précédent si complet
      if (currentSalarieId && currentSalarie.nomSalarie) {
        salaries.set(currentSalarieId, {
          nomSalarie: currentSalarie.nomSalarie,
          remunerationBrute: currentSalarie.remunerationBrute || 0,
          smicReference: currentSalarie.smicReference || 0,
          reductionGenerale: currentSalarie.reductionGenerale || 0,
          reductionMaladie: currentSalarie.reductionMaladie || 0,
          reductionAllocFam: currentSalarie.reductionAllocFam || 0,
        });
      }
      
      // Nouveau salarié
      currentSalarieId = value;
      currentSalarie = { nomSalarie: value };
    }
    
    // S21.G00.30.002 = Prénom
    if (rubrique === 'S21.G00.30.002' && currentSalarie.nomSalarie) {
      currentSalarie.nomSalarie = `${currentSalarie.nomSalarie} ${value}`;
    }
    
    // S21.G00.51.013 = Rémunération brute non plafonnée
    if (rubrique === 'S21.G00.51.013') {
      currentSalarie.remunerationBrute = toEuroCentimes(value);
    }
    
    // S21.G00.81.025 = SMIC de référence de la réduction générale
    if (rubrique === 'S21.G00.81.025') {
      currentSalarie.smicReference = toEuroCentimes(value);
    }
    
    // Cotisations individuelles (S21.G00.81)
    // S21.G00.81.001 = Code de cotisation
    // S21.G00.81.004 = Montant de la cotisation
    if (rubrique === 'S21.G00.81.001') {
      const nextLineIndex = lines.indexOf(line) + 1;
      if (nextLineIndex < lines.length) {
        const nextParsed = parseDSNLine(lines[nextLineIndex]);
        if (nextParsed && nextParsed.rubrique === 'S21.G00.81.004') {
          const montant = toEuroCentimes(nextParsed.value);
          
          // Code 051 = Réduction générale des cotisations patronales
          if (value === '051') {
            currentSalarie.reductionGenerale = montant;
          }
          // Code 027 = Réduction du taux de la cotisation d'assurance maladie
          else if (value === '027') {
            currentSalarie.reductionMaladie = montant;
          }
          // Code 029 = Réduction du taux de la cotisation d'allocations familiales
          else if (value === '029') {
            currentSalarie.reductionAllocFam = montant;
          }
        }
      }
    }
    
    // Détection du taux FNAL (S21.G00.78.003 = Taux de cotisation)
    // Précédé par S21.G00.78.001 = Code de cotisation "060" (FNAL)
    if (rubrique === 'S21.G00.78.001' && value === '060') {
      const nextLineIndex = lines.indexOf(line) + 1;
      if (nextLineIndex < lines.length) {
        const nextParsed = parseDSNLine(lines[nextLineIndex]);
        if (nextParsed && nextParsed.rubrique === 'S21.G00.78.003') {
          tauxFNAL = parseFloat(nextParsed.value.replace(',', '.'));
        }
      }
    }
  }
  
  // Sauvegarder le dernier salarié
  if (currentSalarieId && currentSalarie.nomSalarie) {
    salaries.set(currentSalarieId, {
      nomSalarie: currentSalarie.nomSalarie,
      remunerationBrute: currentSalarie.remunerationBrute || 0,
      smicReference: currentSalarie.smicReference || 0,
      reductionGenerale: currentSalarie.reductionGenerale || 0,
      reductionMaladie: currentSalarie.reductionMaladie || 0,
      reductionAllocFam: currentSalarie.reductionAllocFam || 0,
    });
  }
  
  return {
    salaries,
    tauxFNAL,
    periode,
  };
}

/**
 * Agrège les données de plusieurs fichiers DSN
 */
export function aggregateDSNData(dsnResults: DSNParseResult[]): {
  salariesAggreges: Map<string, SalarieData>;
  tauxFNAL: number | null;
  periodeDebut: string | null;
  periodeFin: string | null;
} {
  const salariesAggreges = new Map<string, SalarieData>();
  let tauxFNAL: number | null = null;
  let periodeDebut: string | null = null;
  let periodeFin: string | null = null;
  
  for (const result of dsnResults) {
    // Récupérer le taux FNAL (devrait être le même pour tous les fichiers)
    if (result.tauxFNAL !== null && tauxFNAL === null) {
      tauxFNAL = result.tauxFNAL;
    }
    
    // Suivre les périodes
    if (result.periode) {
      if (!periodeDebut || result.periode < periodeDebut) {
        periodeDebut = result.periode;
      }
      if (!periodeFin || result.periode > periodeFin) {
        periodeFin = result.periode;
      }
    }
    
    // Agréger les données des salariés
    for (const [id, salarie] of Array.from(result.salaries)) {
      const existing = salariesAggreges.get(id);
      if (existing) {
        // Additionner les montants
        existing.remunerationBrute += salarie.remunerationBrute;
        existing.smicReference += salarie.smicReference;
        existing.reductionGenerale += salarie.reductionGenerale;
        existing.reductionMaladie += salarie.reductionMaladie;
        existing.reductionAllocFam += salarie.reductionAllocFam;
      } else {
        // Nouveau salarié
        salariesAggreges.set(id, { ...salarie });
      }
    }
  }
  
  return {
    salariesAggreges,
    tauxFNAL,
    periodeDebut,
    periodeFin,
  };
}
