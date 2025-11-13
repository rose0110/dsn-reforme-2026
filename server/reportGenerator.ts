import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, ImageRun } from 'docx';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import { ChartConfiguration } from 'chart.js';

interface SalarieData {
  nomSalarie: string;
  prenomSalarie: string;
  remunerationBrute: number;
  smicReference: number;
  reductionSS: number;
  reductionRetraite: number;
  reductionMaladie: number;
  reductionAF: number;
  totalReductions: number;
  reduction2026: number;
  difference2026: number;
}

interface EntrepriseInfo {
  siren: string | null;
  nicSiege: string | null;
  siret: string | null;
  raisonSociale: string | null;
  codeApe: string | null;
  adresse: {
    voie: string | null;
    complement: string | null;
    codePostal: string | null;
    ville: string | null;
    codePays: string | null;
  };
}

interface ReportData {
  entreprise: EntrepriseInfo;
  nombreMois: number;
  nombreSalaries: number;
  totalReductions2025: number;
  totalReductions2026: number;
  difference: number;
  pourcentageVariation: number;
  top10Salaries: SalarieData[];
  periodeDebut: string;
  periodeFin: string;
  monthlyData?: Array<{ month: string; reductions2025: number; reductions2026: number; }>;
}

/**
 * Formate un montant au format français (virgule + espace pour milliers)
 * @param amount Montant à formater
 * @returns Montant formaté (ex: "1 234,56")
 */
function formatMontantFR(amount: number): string {
  return amount.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

async function generateLineChart(data: ReportData): Promise<Buffer> {
  const width = 800;
  const height = 400;
  const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });

  const monthlyData = data.monthlyData || [];
  const labels = monthlyData.map(d => d.month);
  const reductions2025 = monthlyData.map(d => d.reductions2025);
  const reductions2026 = monthlyData.map(d => d.reductions2026);

  const configuration: ChartConfiguration = {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Réductions 2025',
          data: reductions2025,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 3,
          tension: 0.4,
        },
        {
          label: 'Réductions 2026',
          data: reductions2026,
          borderColor: 'rgb(34, 197, 94)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          borderWidth: 3,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: 'Évolution Mois par Mois - Réductions 2025 vs 2026',
          font: { size: 18 },
        },
        legend: {
          display: true,
          position: 'bottom',
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `${value} €`,
          },
        },
      },
    },
  };

  return await chartJSNodeCanvas.renderToBuffer(configuration);
}

async function generateBarChart(data: ReportData): Promise<Buffer> {
  const width = 800;
  const height = 400;
  const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });

  const configuration: ChartConfiguration = {
    type: 'bar',
    data: {
      labels: ['Réductions 2025', 'Réductions 2026'],
      datasets: [{
        label: 'Montant (€)',
        data: [data.totalReductions2025, data.totalReductions2026],
        backgroundColor: ['rgba(59, 130, 246, 0.7)', 'rgba(34, 197, 94, 0.7)'],
        borderColor: ['rgb(59, 130, 246)', 'rgb(34, 197, 94)'],
        borderWidth: 2,
      }],
    },
    options: {
      responsive: false,
      plugins: {
        title: {
          display: true,
          text: 'Comparaison Réductions 2025 vs 2026',
          font: { size: 18 },
        },
        legend: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `${value} €`,
          },
        },
      },
    },
  };

  return await chartJSNodeCanvas.renderToBuffer(configuration);
}

export async function generateReport(data: ReportData): Promise<Buffer> {
  const isNegative = data.difference < 0;
  const impactText = isNegative 
    ? `baisse de réduction de ${Math.abs(data.pourcentageVariation).toFixed(1)}%`
    : `hausse de réduction de ${Math.abs(data.pourcentageVariation).toFixed(1)}%`;

  // Générer les graphiques
  const barChartImage = await generateBarChart(data);
  const lineChartImage = data.monthlyData && data.monthlyData.length > 0 
    ? await generateLineChart(data) 
    : null;

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        // En-tête
        new Paragraph({
          text: "Analyse d'Impact - Réforme Cotisations Sociales 2026",
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
        new Paragraph({
          text: `Date de génération : ${new Date().toLocaleDateString('fr-FR')}`,
          alignment: AlignmentType.CENTER,
          spacing: { after: 600 },
        }),

        // Section 1 : Informations Entreprise
        new Paragraph({
          text: "Informations Entreprise",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Raison sociale : ", bold: true }),
            new TextRun(data.entreprise.raisonSociale || "Non renseignée"),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "SIREN : ", bold: true }),
            new TextRun(data.entreprise.siren || "Non renseigné"),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "SIRET : ", bold: true }),
            new TextRun(data.entreprise.siret || "Non renseigné"),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Adresse : ", bold: true }),
            new TextRun([
              data.entreprise.adresse.voie,
              data.entreprise.adresse.complement,
              data.entreprise.adresse.codePostal,
              data.entreprise.adresse.ville,
            ].filter(Boolean).join(', ') || "Non renseignée"),
          ],
          spacing: { after: 400 },
        }),

        // Section 2 : Introduction
        new Paragraph({
          text: "Introduction",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
        new Paragraph({
          text: "Suite à la réforme des cotisations sociales prévue pour 2026 (RGDU - Réduction Générale Des Urssaf), nous avons analysé vos déclarations sociales nominatives (DSN) pour évaluer l'impact financier sur votre entreprise.",
          spacing: { after: 400 },
        }),

        // Section 3 : Synthèse
        new Paragraph({
          text: "Synthèse de l'Analyse",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Période analysée : ", bold: true }),
            new TextRun(`${data.nombreMois} mois (de ${data.periodeDebut} à ${data.periodeFin})`),
          ],
          spacing: { after: 100 },
        }),
        ...(data.nombreMois < 12 ? [
          new Paragraph({
            children: [
              new TextRun({ text: "⚠️ Projection annuelle : ", bold: true, color: "FF6600" }),
              new TextRun({ text: "Les montants ci-dessous sont projetés sur 12 mois", color: "FF6600" }),
            ],
            spacing: { after: 100 },
          }),
        ] : []),
        new Paragraph({
          children: [
            new TextRun({ text: "Nombre de salariés : ", bold: true }),
            new TextRun(data.nombreSalaries.toString()),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Total Réductions 2025 : ", bold: true }),
            new TextRun(`${formatMontantFR(data.totalReductions2025)} €`),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Total Réductions 2026 : ", bold: true }),
            new TextRun(`${formatMontantFR(data.totalReductions2026)} €`),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Impact total : ", bold: true }),
            new TextRun({
              text: `${formatMontantFR(data.difference)} €`,
              color: isNegative ? "FF0000" : "00FF00",
              bold: true,
            }),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Variation : ", bold: true }),
            new TextRun({
              text: impactText,
              color: isNegative ? "FF0000" : "00FF00",
              bold: true,
            }),
          ],
          spacing: { after: 400 },
        }),

        // Section 4 : Graphiques
        new Paragraph({
          text: "Graphiques Comparatifs",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),
        new Paragraph({
          children: [new TextRun({ text: "Comparaison Globale", bold: true })],
          spacing: { before: 200, after: 100 },
        }),
        new Paragraph({
          children: [
            new ImageRun({
              data: barChartImage,
              transformation: {
                width: 600,
                height: 300,
              },
              type: 'png',
            } as any),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
        }),
        ...(lineChartImage ? [
          new Paragraph({
            children: [new TextRun({ text: "Évolution Mensuelle", bold: true })],
            spacing: { before: 200, after: 100 },
          }),
          new Paragraph({
            children: [
              new ImageRun({
                data: lineChartImage,
                transformation: {
                  width: 600,
                  height: 300,
                },
                type: 'png',
              } as any),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
        ] : []),

        // Section 5 : Top 10 Salariés
        new Paragraph({
          text: "Top 10 Salariés les Plus Impactés",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 400, after: 200 },
        }),

        // Tableau
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            // En-tête
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Rang", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Nom", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Prénom", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Réd. 2025", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Réd. 2026", bold: true })] })] }),
                new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Différence", bold: true })] })] }),
              ],
            }),
            // Données
            ...data.top10Salaries.map((salarie, index) => 
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph((index + 1).toString())] }),
                  new TableCell({ children: [new Paragraph(salarie.nomSalarie)] }),
                  new TableCell({ children: [new Paragraph(salarie.prenomSalarie)] }),
                  new TableCell({ children: [new Paragraph(`${formatMontantFR(salarie.totalReductions)} €`)] }),
                  new TableCell({ children: [new Paragraph(`${formatMontantFR(salarie.reduction2026)} €`)] }),
                  new TableCell({ children: [new Paragraph(`${formatMontantFR(salarie.difference2026)} €`)] }),
                ],
              })
            ),
          ],
        }),

        // Section 6 : Conclusion
        new Paragraph({
          text: "Conclusion et Recommandations",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 600, after: 200 },
        }),
        new Paragraph({
          text: isNegative
            ? `Votre entreprise subira une ${impactText}, soit un manque à gagner de ${formatMontantFR(Math.abs(data.difference))} € ${data.nombreMois < 12 ? 'sur l\'année (projection)' : 'par an'}. Nous vous recommandons de prévoir cet impact dans votre budget prévisionnel 2026.`
            : `Votre entreprise bénéficiera d'une ${impactText}, soit un gain de ${formatMontantFR(Math.abs(data.difference))} € ${data.nombreMois < 12 ? 'sur l\'année (projection)' : 'par an'}. Cette amélioration pourra être intégrée dans votre budget prévisionnel 2026.`,
          spacing: { after: 200 },
        }),
      ],
    }],
  });

  return await Packer.toBuffer(doc);
}
