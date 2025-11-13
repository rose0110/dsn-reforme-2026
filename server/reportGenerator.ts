import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';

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
  codeAPE: string | null;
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
}

export async function generateReport(data: ReportData): Promise<Buffer> {
  const isNegative = data.difference < 0;
  const impactText = isNegative 
    ? `baisse de réduction de ${Math.abs(data.pourcentageVariation).toFixed(1)}%`
    : `hausse de réduction de ${Math.abs(data.pourcentageVariation).toFixed(1)}%`;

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
            new TextRun(`${data.totalReductions2025.toFixed(2)} €`),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Total Réductions 2026 : ", bold: true }),
            new TextRun(`${data.totalReductions2026.toFixed(2)} €`),
          ],
          spacing: { after: 100 },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: "Impact total : ", bold: true }),
            new TextRun({
              text: `${data.difference.toFixed(2)} €`,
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

        // Section 4 : Top 10 Salariés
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
                  new TableCell({ children: [new Paragraph(`${salarie.totalReductions.toFixed(2)} €`)] }),
                  new TableCell({ children: [new Paragraph(`${salarie.reduction2026.toFixed(2)} €`)] }),
                  new TableCell({ children: [new Paragraph(`${salarie.difference2026.toFixed(2)} €`)] }),
                ],
              })
            ),
          ],
        }),

        // Section 5 : Conclusion
        new Paragraph({
          text: "Conclusion et Recommandations",
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 600, after: 200 },
        }),
        new Paragraph({
          text: isNegative
            ? `Votre entreprise subira une ${impactText}, soit un manque à gagner de ${Math.abs(data.difference).toFixed(2)} € ${data.nombreMois < 12 ? 'sur l\'année (projection)' : 'par an'}. Nous vous recommandons de prévoir cet impact dans votre budget prévisionnel 2026.`
            : `Votre entreprise bénéficiera d'une ${impactText}, soit un gain de ${Math.abs(data.difference).toFixed(2)} € ${data.nombreMois < 12 ? 'sur l\'année (projection)' : 'par an'}. Cette amélioration pourra être intégrée dans votre budget prévisionnel 2026.`,
          spacing: { after: 200 },
        }),
      ],
    }],
  });

  return await Packer.toBuffer(doc);
}
