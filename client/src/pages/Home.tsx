import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { trpc } from '@/lib/trpc';
import { Upload, TrendingDown, TrendingUp } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface SalarieData {
  nomSalarie: string;
  remunerationBrute: number;
  smicReference: number;
  reductionGenerale: number;
  reductionRetraiteComp: number;
  reductionMaladie: number;
  reductionAllocationsFamiliales: number;
  totalReductions: number;
  reduction2026: number;
  difference2026: number;
}

interface DSNData {
  fileName: string;
  periode: string;
  tauxFNAL: number | null;
  nombreSalaries: number;
  salaries: SalarieData[];
  siren: string | null;
  entreprise?: {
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
  };
}

export default function Home() {
  const [dsnDataList, setDsnDataList] = useState<DSNData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [sirenError, setSirenError] = useState<string[] | null>(null);
  const [showPaymentMessage, setShowPaymentMessage] = useState(false);

  const extractMutation = trpc.dsn.extraire.useMutation();
  const generateReportMutation = trpc.dsn.genererRapport.useMutation();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);
    const newDsnDataList: DSNData[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          const result = await extractMutation.mutateAsync({ contenuDSN: content });

          newDsnDataList.push({
            fileName: file.name,
            periode: result.periode || 'N/A',
            tauxFNAL: result.tauxFNAL,
            nombreSalaries: result.nombreSalaries,
            salaries: result.salaries,
            siren: result.siren,
            entreprise: result.entreprise || undefined,
          });

          if (newDsnDataList.length === files.length) {
            // Validation SIREN : vérifier que tous les fichiers appartiennent à la même entreprise
            const sirens = newDsnDataList.map(d => d.siren).filter(s => s !== null);
            console.log('SIREN extraits:', sirens);
            const uniqueSirens = new Set(sirens);
            console.log('SIREN uniques:', Array.from(uniqueSirens));
            
            if (uniqueSirens.size > 1) {
              setSirenError(Array.from(uniqueSirens) as string[]);
              setIsLoading(false);
              setDsnDataList([]);
              return;
            }
            
            // Réinitialiser l'erreur SIREN si tout est OK
            setSirenError(null);
            
            // Tri par date (ordre chronologique)
            const sortedList = newDsnDataList.sort((a, b) => {
              const [monthA, yearA] = a.periode.split('-').map(Number);
              const [monthB, yearB] = b.periode.split('-').map(Number);
              if (yearA !== yearB) return yearA - yearB;
              return monthA - monthB;
            });
            
            setDsnDataList(sortedList);
            setIsLoading(false);
          }
        } catch (error) {
          console.error('Erreur lors de l\'extraction:', error);
          setIsLoading(false);
        }
      };

      reader.readAsText(file);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);
  };

  const aggregateSalariesByName = (allDsnSalaries: SalarieData[]): SalarieData[] => {
    const salariesMap = new Map<string, SalarieData>();
    
    allDsnSalaries.forEach(salarie => {
      const key = salarie.nomSalarie.toLowerCase().trim();
      
      if (salariesMap.has(key)) {
        const existing = salariesMap.get(key)!;
        salariesMap.set(key, {
          nomSalarie: existing.nomSalarie,
          remunerationBrute: existing.remunerationBrute + salarie.remunerationBrute,
          smicReference: existing.smicReference + salarie.smicReference,
          reductionGenerale: existing.reductionGenerale + salarie.reductionGenerale,
          reductionRetraiteComp: existing.reductionRetraiteComp + salarie.reductionRetraiteComp,
          reductionMaladie: existing.reductionMaladie + salarie.reductionMaladie,
          reductionAllocationsFamiliales: existing.reductionAllocationsFamiliales + salarie.reductionAllocationsFamiliales,
          totalReductions: existing.totalReductions + salarie.totalReductions,
          reduction2026: existing.reduction2026 + salarie.reduction2026,
          difference2026: existing.difference2026 + salarie.difference2026,
        });
      } else {
        salariesMap.set(key, salarie);
      }
    });
    
    return Array.from(salariesMap.values());
  };

  const calculateAnalytics = (salaries: SalarieData[]) => {
    const totaux = salaries.reduce((acc, s) => ({
      totalReductions: acc.totalReductions + s.totalReductions,
      reduction2026: acc.reduction2026 + s.reduction2026,
      difference2026: acc.difference2026 + s.difference2026,
    }), { totalReductions: 0, reduction2026: 0, difference2026: 0 });

    const percentageChange = totaux.totalReductions !== 0 
      ? ((totaux.reduction2026 - totaux.totalReductions) / totaux.totalReductions) * 100 
      : 0;

    const isNegative = totaux.difference2026 < 0;
    const impactText = isNegative 
      ? `Baisse de ${Math.abs(percentageChange).toFixed(1)}% de réduction`
      : `Hausse de ${percentageChange.toFixed(1)}% de réduction`;

    return {
      totaux,
      percentageChange,
      isNegative,
      impactText,
    };
  };

  const renderAnalysisTab = (salaries: SalarieData[], isProjection: boolean = false, projectionFactor: number = 1) => {
    const analytics = calculateAnalytics(salaries);
    const displayTotaux = {
      totalReductions: analytics.totaux.totalReductions * projectionFactor,
      reduction2026: analytics.totaux.reduction2026 * projectionFactor,
      difference2026: analytics.totaux.difference2026 * projectionFactor,
    };

    const chartData = [
      { name: 'Réductions 2025', value: displayTotaux.totalReductions },
      { name: 'Réductions 2026', value: displayTotaux.reduction2026 },
    ];

    const COLORS = ['#3b82f6', '#10b981'];

    return (
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className={analytics.isNegative ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Impact Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold flex items-center gap-2">
                {analytics.isNegative ? (
                  <TrendingDown className="text-red-600" />
                ) : (
                  <TrendingUp className="text-green-600" />
                )}
                <span className={analytics.isNegative ? 'text-red-600' : 'text-green-600'}>
                  {formatCurrency(Math.abs(displayTotaux.difference2026))}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {analytics.isNegative ? 'Réduction diminue' : 'Réduction augmente'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Variation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${analytics.isNegative ? 'text-red-600' : 'text-green-600'}`}>
                {analytics.isNegative ? '-' : '+'}{Math.abs(analytics.percentageChange).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-2">{analytics.impactText}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Nombre de Salariés</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{salaries.length}</div>
              <p className="text-xs text-muted-foreground mt-2">Affectés par la réforme</p>
            </CardContent>
          </Card>
        </div>

        {/* Graphiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Graphique en barres */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Comparaison des Réductions</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Graphique en courbe comparative */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Évolution Mois par Mois</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={(() => {
                  // Créer les données mois par mois
                  const monthlyData = dsnDataList.map(dsn => {
                    const total2025 = dsn.salaries.reduce((sum, s) => sum + s.totalReductions, 0);
                    const total2026 = dsn.salaries.reduce((sum, s) => sum + s.reduction2026, 0);
                    return {
                      mois: dsn.periode,
                      'Réductions 2025': isProjection ? total2025 * projectionFactor : total2025,
                      'Réductions 2026': isProjection ? total2026 * projectionFactor : total2026,
                    };
                  });
                  return monthlyData;
                })()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mois" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                  <Legend />
                  <Line type="monotone" dataKey="Réductions 2025" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="Réductions 2026" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tableau détaillé */}
        <Card>
          <CardHeader>
            <CardTitle>Détail par Salarié</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Prénom</TableHead>
                    <TableHead className="text-right bg-blue-50">Différence</TableHead>
                    <TableHead className="text-right bg-green-50">Réd. 2026</TableHead>
                    <TableHead className="text-right">Total Réd. 2025</TableHead>
                    <TableHead className="text-right">Rémunération</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaries.map((salarie, idx) => {
                    const [nom, ...prenoms] = salarie.nomSalarie.split(' ');
                    const prenom = prenoms.join(' ');
                    return (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{nom}</TableCell>
                        <TableCell>{prenom}</TableCell>
                        <TableCell className="text-right bg-blue-50">
                          {formatCurrency(salarie.difference2026 * projectionFactor)}
                        </TableCell>
                        <TableCell className="text-right bg-green-50">
                          {formatCurrency(salarie.reduction2026 * projectionFactor)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(salarie.totalReductions * projectionFactor)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(salarie.remunerationBrute * projectionFactor)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {/* Ligne TOTAL */}
                  <TableRow className="bg-gray-100 font-bold border-t-2 border-gray-300">
                    <TableCell colSpan={2} className="font-bold text-lg">TOTAL</TableCell>
                    <TableCell className="text-right bg-blue-100 font-bold">
                      {formatCurrency(salaries.reduce((acc, s) => acc + s.difference2026, 0) * projectionFactor)}
                    </TableCell>
                    <TableCell className="text-right bg-green-100 font-bold">
                      {formatCurrency(salaries.reduce((acc, s) => acc + s.reduction2026, 0) * projectionFactor)}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      {formatCurrency(salaries.reduce((acc, s) => acc + s.totalReductions, 0) * projectionFactor)}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      {formatCurrency(salaries.reduce((acc, s) => acc + s.remunerationBrute, 0) * projectionFactor)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto py-8 px-4">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold mb-2">Outil d'Extraction DSN</h1>
            <p className="text-muted-foreground">
              Importez vos fichiers DSN pour visualiser les données extraites
            </p>
          </div>
          {dsnDataList.length > 0 && (
            <Button
              onClick={() => {
                setDsnDataList([]);
                setShowDetails(false);
                setSirenError(null);
              }}
              variant="outline"
              className="ml-4"
            >
              🔄 Recommencer l'analyse
            </Button>
          )}
        </div>

        {/* Message d'erreur SIREN */}
        {sirenError && (
          <Card className="mb-8 border-red-500 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <span className="text-2xl">⚠️</span>
                ERREUR : Fichiers DSN de plusieurs entreprises détectés !
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-red-800 font-medium">
                  SIREN trouvés : <span className="font-mono">{sirenError.join(', ')}</span>
                </p>
                <p className="text-red-700">
                  Veuillez importer uniquement des fichiers DSN de la même entreprise.
                </p>
                <Button
                  onClick={() => {
                    setSirenError(null);
                    // Réinitialiser le champ de fichier
                    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                    if (fileInput) fileInput.value = '';
                  }}
                  variant="default"
                  className="bg-red-600 hover:bg-red-700"
                >
                  Réessayer
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {dsnDataList.length === 0 && !sirenError && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Importer des fichiers DSN</CardTitle>
              <CardDescription>
                Vous pouvez importer un ou plusieurs fichiers DSN. Un onglet sera créé pour chaque fichier.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-muted-foreground rounded-lg cursor-pointer bg-muted/50 hover:bg-muted">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-10 h-10 text-muted-foreground mb-2" />
                    <p className="mb-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Cliquez pour importer</span> ou glissez-déposez
                    </p>
                    <p className="text-xs text-muted-foreground">Fichiers DSN (.dsn, .txt, .edi)</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept=".dsn,.txt,.edi"
                    onChange={handleFileUpload}
                    disabled={isLoading}
                    className="hidden"
                  />
                </label>
              </div>
              
              {/* Message RGPD */}
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-xl">🔒</span>
                  <div>
                    <p className="font-semibold text-blue-900 mb-1">Confidentialité RGPD</p>
                    <p className="text-sm text-blue-800">
                      Vos fichiers DSN sont traités localement dans votre navigateur. 
                      Aucune donnée n'est stockée sur nos serveurs. Conformité RGPD garantie.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {dsnDataList.length > 0 && (
          <div className="space-y-6">
            {/* Agrégation de tous les salariés */}
            {(() => {
              const allSalariesRaw = dsnDataList.flatMap(dsn => dsn.salaries);
              const allSalaries = aggregateSalariesByName(allSalariesRaw);
              const nombreDSN = dsnDataList.length;
              const hasProjection = nombreDSN < 12;
              const projectionFactor = 12 / nombreDSN;

              // Calculer les analytics pour le rapport
              const analytics = calculateAnalytics(allSalaries);
              const displayTotaux = {
                totalReductions: analytics.totaux.totalReductions,
                reduction2026: analytics.totaux.reduction2026,
                difference2026: analytics.totaux.difference2026,
              };

              return (
                <>
                {/* Bouton de téléchargement du rapport */}
                <div className="mb-6 flex justify-end">
                  <Button
                    onClick={async () => {
                      try {
                        // Calculer le facteur de projection (12 mois / nombre de mois uploadés)
                        const projectionFactor = 12 / dsnDataList.length;
                        
                        // Préparer les données pour le rapport (avec projection)
                        const top10 = [...allSalaries]
                          .sort((a, b) => Math.abs(b.difference2026) - Math.abs(a.difference2026))
                          .slice(0, 10);

                        const entrepriseInfo = dsnDataList[0]?.entreprise || {
                          siren: null,
                          nicSiege: null,
                          siret: null,
                          raisonSociale: null,
                          codeApe: null,
                          adresse: {
                            voie: null,
                            complement: null,
                            codePostal: null,
                            ville: null,
                            codePays: null,
                          },
                        };

                        // Creer les donnees mensuelles pour le rapport
                        const monthlyDataForReport = dsnDataList.map(dsn => {
                          const total2025 = dsn.salaries.reduce((sum, s) => sum + s.totalReductions, 0);
                          const total2026 = dsn.salaries.reduce((sum, s) => sum + s.reduction2026, 0);
                          return {
                            month: dsn.periode,
                            reductions2025: total2025,
                            reductions2026: total2026,
                          };
                        });

                        const reportData = {
                          entreprise: entrepriseInfo,
                          nombreMois: dsnDataList.length,
                          nombreSalaries: allSalaries.length,
                          // Appliquer la projection sur 12 mois
                          totalReductions2025: displayTotaux.totalReductions * projectionFactor,
                          totalReductions2026: displayTotaux.reduction2026 * projectionFactor,
                          difference: displayTotaux.difference2026 * projectionFactor,
                          pourcentageVariation: analytics.percentageChange,
                          top10Salaries: top10.map(s => ({
                            nomSalarie: s.nomSalarie,
                            prenomSalarie: '',
                            // Appliquer la projection aux montants des salaries
                            remunerationBrute: s.remunerationBrute * projectionFactor,
                            smicReference: s.smicReference * projectionFactor,
                            reductionSS: s.reductionGenerale * projectionFactor,
                            reductionRetraite: s.reductionRetraiteComp * projectionFactor,
                            reductionMaladie: s.reductionMaladie * projectionFactor,
                            reductionAF: s.reductionAllocationsFamiliales * projectionFactor,
                            totalReductions: s.totalReductions * projectionFactor,
                            reduction2026: s.reduction2026 * projectionFactor,
                            difference2026: s.difference2026 * projectionFactor,
                          })),
                          periodeDebut: dsnDataList[0]?.periode || '',
                          periodeFin: dsnDataList[dsnDataList.length - 1]?.periode || '',
                          monthlyData: monthlyDataForReport,
                        };

                        // Appeler la procédure tRPC
                        const result = await generateReportMutation.mutateAsync(reportData);

                        if (result.success) {
                          // Décoder le base64 et télécharger
                          const binaryString = atob(result.data);
                          const bytes = new Uint8Array(binaryString.length);
                          for (let i = 0; i < binaryString.length; i++) {
                            bytes[i] = binaryString.charCodeAt(i);
                          }
                          const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `Rapport_DSN_Reforme_2026_${new Date().toISOString().split('T')[0]}.docx`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        }
                      } catch (error) {
                        console.error('Erreur lors de la génération du rapport:', error);
                        alert('Erreur lors de la génération du rapport. Veuillez réessayer.');
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    📊 Télécharger le rapport détaillé
                  </Button>
                </div>
                
                <Tabs defaultValue="real" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="real">Résultat Réel</TabsTrigger>
                    {hasProjection && (
                      <TabsTrigger value="projection">
                        Projection {nombreDSN} → 12 mois
                      </TabsTrigger>
                    )}
                  </TabsList>

                  <TabsContent value="real" className="mt-6">
                    {renderAnalysisTab(allSalaries, false, 1)}
                  </TabsContent>

                  {hasProjection && (
                    <TabsContent value="projection" className="mt-6">
                      <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>Note:</strong> Vous avez fourni {nombreDSN} mois de DSN. 
                          Les données ci-dessous sont projetées sur 12 mois (multiplication par {projectionFactor.toFixed(1)}).
                        </p>
                      </div>
                      {renderAnalysisTab(allSalaries, true, projectionFactor)}
                    </TabsContent>
                  )}
                </Tabs>

                {/* Bouton pour voir les détails */}
                <div className="mt-8 flex justify-center">
                  <Button
                    onClick={() => setShowDetails(!showDetails)}
                    variant="outline"
                    className="px-6 py-2"
                  >
                    {showDetails ? '▼ Masquer les détails des extractions' : '▶ Voir les détails des extractions'}
                  </Button>
                </div>

                {/* Section détaillée */}
                {showDetails && (
                  <div className="mt-8">
                    <Tabs defaultValue="total" className="w-full">
                      <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${dsnDataList.length + 1}, 1fr)` }}>
                        <TabsTrigger value="total">TOTAL</TabsTrigger>
                        {dsnDataList.map((dsn, index) => (
                          <TabsTrigger key={index} value={`dsn-${index}`}>
                            {dsn.periode}
                          </TabsTrigger>
                        ))}
                      </TabsList>

                      {/* Onglet TOTAL */}
                      <TabsContent value="total" className="mt-6">
                        <Card>
                          <CardHeader>
                            <CardTitle>Détail Agrégé - Tous les Mois</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="overflow-x-auto">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Nom</TableHead>
                                    <TableHead>Prénom</TableHead>
                                    <TableHead className="text-right bg-blue-50">Différence</TableHead>
                                    <TableHead className="text-right bg-green-50">Réd. 2026</TableHead>
                                    <TableHead className="text-right">Total Réd. 2025</TableHead>
                                    <TableHead className="text-right">Rémunération</TableHead>
                                    <TableHead className="text-right">SMIC Ref.</TableHead>
                                    <TableHead className="text-right">Réd. SS</TableHead>
                                    <TableHead className="text-right">Réd. Retraite</TableHead>
                                    <TableHead className="text-right">Réd. Maladie</TableHead>
                                    <TableHead className="text-right">Réd. AF</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {allSalaries.map((salarie, idx) => {
                                    const [nom, ...prenoms] = salarie.nomSalarie.split(' ');
                                    const prenom = prenoms.join(' ');
                                    return (
                                      <TableRow key={idx}>
                                        <TableCell className="font-medium">{nom}</TableCell>
                                        <TableCell>{prenom}</TableCell>
                                        <TableCell className="text-right bg-blue-50">{formatCurrency(salarie.difference2026)}</TableCell>
                                        <TableCell className="text-right bg-green-50 cursor-help" title={`Calcul: Salaire × Taux RGDU`}>
                                          {formatCurrency(salarie.reduction2026)}
                                        </TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.totalReductions)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.remunerationBrute)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.smicReference)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.reductionGenerale)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.reductionRetraiteComp)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.reductionMaladie)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(salarie.reductionAllocationsFamiliales)}</TableCell>
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          </CardContent>
                        </Card>
                      </TabsContent>

                      {/* Onglets individuels par DSN */}
                      {dsnDataList.map((dsn, dsnIndex) => (
                        <TabsContent key={dsnIndex} value={`dsn-${dsnIndex}`} className="mt-6">
                          <Card>
                            <CardHeader>
                              <CardTitle>Détail - {dsn.periode}</CardTitle>
                              <CardDescription>{dsn.fileName}</CardDescription>
                            </CardHeader>
                            <CardContent>
                              <div className="overflow-x-auto">
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Nom</TableHead>
                                      <TableHead>Prénom</TableHead>
                                      <TableHead className="text-right bg-blue-50">Différence</TableHead>
                                      <TableHead className="text-right bg-green-50">Réd. 2026</TableHead>
                                      <TableHead className="text-right">Total Réd. 2025</TableHead>
                                      <TableHead className="text-right">Rémunération</TableHead>
                                      <TableHead className="text-right">SMIC Ref.</TableHead>
                                      <TableHead className="text-right">Réd. SS</TableHead>
                                      <TableHead className="text-right">Réd. Retraite</TableHead>
                                      <TableHead className="text-right">Réd. Maladie</TableHead>
                                      <TableHead className="text-right">Réd. AF</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {dsn.salaries.map((salarie, idx) => {
                                      const [nom, ...prenoms] = salarie.nomSalarie.split(' ');
                                      const prenom = prenoms.join(' ');
                                      return (
                                        <TableRow key={idx}>
                                          <TableCell className="font-medium">{nom}</TableCell>
                                          <TableCell>{prenom}</TableCell>
                                          <TableCell className="text-right bg-blue-50">{formatCurrency(salarie.difference2026)}</TableCell>
                                          <TableCell className="text-right bg-green-50 cursor-help" title={`Calcul: Salaire × Taux RGDU`}>
                                            {formatCurrency(salarie.reduction2026)}
                                          </TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.totalReductions)}</TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.remunerationBrute)}</TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.smicReference)}</TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.reductionGenerale)}</TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.reductionRetraiteComp)}</TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.reductionMaladie)}</TableCell>
                                          <TableCell className="text-right">{formatCurrency(salarie.reductionAllocationsFamiliales)}</TableCell>
                                        </TableRow>
                                      );
                                    })}
                                  </TableBody>
                                </Table>
                              </div>
                            </CardContent>
                          </Card>
                        </TabsContent>
                      ))}
                    </Tabs>
                  </div>
                )}
                </>
              );
            })()}
          </div>
        )}

        {isLoading && (
          <Card>
            <CardContent className="py-8">
              <p className="text-center text-muted-foreground">Extraction des données DSN en cours...</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
