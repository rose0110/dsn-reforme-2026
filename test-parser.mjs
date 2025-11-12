import { readFileSync } from 'fs';
import { parseDSN, aggregateDSNData } from './server/dsnParser.ts';
import { calculerImpactGlobal } from './server/calculReforme.ts';

// Lire le fichier de test
const content = readFileSync('./test-dsn-exemple.txt', 'utf-8');

console.log('=== Test du Parser DSN ===\n');

// Parser le fichier
const result = parseDSN(content);

console.log('Période:', result.periode);
console.log('Taux FNAL:', result.tauxFNAL);
console.log('Nombre de salariés:', result.salaries.size);
console.log('\n=== Détail des salariés ===\n');

for (const [id, salarie] of Array.from(result.salaries)) {
  console.log(`Salarié: ${salarie.nomSalarie}`);
  console.log(`  Rémunération brute: ${(salarie.remunerationBrute / 100).toFixed(2)} €`);
  console.log(`  SMIC de référence: ${(salarie.smicReference / 100).toFixed(2)} €`);
  console.log(`  Réduction générale: ${(salarie.reductionGenerale / 100).toFixed(2)} €`);
  console.log(`  Réduction maladie: ${(salarie.reductionMaladie / 100).toFixed(2)} €`);
  console.log(`  Réduction alloc. fam.: ${(salarie.reductionAllocFam / 100).toFixed(2)} €`);
  console.log('');
}

// Agréger (même si on n'a qu'un fichier)
const aggregated = aggregateDSNData([result]);

console.log('=== Agrégation ===\n');
console.log('Période:', aggregated.periodeDebut, '-', aggregated.periodeFin);
console.log('Taux FNAL:', aggregated.tauxFNAL);

// Calculer l'impact
const salariesArray = Array.from(aggregated.salariesAggreges.values());
const impact = calculerImpactGlobal(salariesArray, true); // < 50 salariés

console.log('\n=== Calcul de l\'impact ===\n');
console.log(`Total économies 2025: ${(impact.totalEconomie2025 / 100).toFixed(2)} €`);
console.log(`Total économies 2026: ${(impact.totalEconomie2026 / 100).toFixed(2)} €`);
console.log(`Impact total: ${(impact.impactTotal / 100).toFixed(2)} €`);
console.log(`Nombre de salariés: ${impact.nombreSalaries}`);

console.log('\n=== Détail par salarié ===\n');
for (const s of impact.salaries) {
  console.log(`${s.nomSalarie}:`);
  console.log(`  Réduction 2025: ${(s.totalReduction2025 / 100).toFixed(2)} €`);
  console.log(`  Réduction 2026: ${(s.totalReduction2026 / 100).toFixed(2)} €`);
  console.log(`  Impact: ${(s.impact / 100).toFixed(2)} € ${s.impact > 0 ? '(économie)' : s.impact < 0 ? '(hausse)' : '(neutre)'}`);
  console.log('');
}
