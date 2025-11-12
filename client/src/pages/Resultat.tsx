import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { APP_TITLE, getLoginUrl } from "@/const";
import { ArrowLeft, Calculator, Download, TrendingDown, TrendingUp } from "lucide-react";
import { Link, useParams } from "wouter";
import { toast } from "sonner";

function formatEuros(centimes: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(centimes / 100);
}

function ImpactBadge({ impact }: { impact: number }) {
  if (impact > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
        <TrendingDown className="h-3 w-3" />
        Économie
      </span>
    );
  } else if (impact < 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
        <TrendingUp className="h-3 w-3" />
        Hausse
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-medium">
      Neutre
    </span>
  );
}

export default function Resultat() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const params = useParams<{ id: string }>();
  const analyseId = params.id ? parseInt(params.id) : 0;

  const { data, isLoading, error } = trpc.dsn.detailAnalyse.useQuery(
    { analyseId },
    { enabled: isAuthenticated && analyseId > 0 }
  );

  const handleExportCSV = () => {
    if (!data) return;

    const headers = [
      "Nom du salarié",
      "Rémunération brute (€)",
      "SMIC de référence (€)",
      "Réduction 2025 (€)",
      "Réduction 2026 (€)",
      "Impact (€)",
    ];

    const rows = data.salaries.map((s) => [
      s.nomSalarie,
      (s.remunerationBrute / 100).toFixed(2),
      (s.smicReference / 100).toFixed(2),
      (s.totalReduction2025 / 100).toFixed(2),
      (s.totalReduction2026 / 100).toFixed(2),
      (s.impact / 100).toFixed(2),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `analyse-dsn-${analyseId}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success("Export CSV réussi");
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Connexion requise</CardTitle>
            <CardDescription>
              Vous devez être connecté pour accéder aux résultats.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Se connecter</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Erreur</CardTitle>
            <CardDescription>
              Impossible de charger les résultats de l'analyse.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/analyser">Retour</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { analyse, salaries } = data;
  const impactAnnuel = Math.round((analyse.impactTotal / analyse.nombreDsn) * 12);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/analyser">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Calculator className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">{APP_TITLE}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="mr-2 h-4 w-4" />
              Exporter CSV
            </Button>
            <Button variant="outline" asChild>
              <Link href="/historique">Mes analyses</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Résultats de l'analyse</h1>
            <p className="text-muted-foreground">
              Analyse basée sur {analyse.nombreDsn} fichier(s) DSN
              {analyse.periodeDebut && analyse.periodeFin && (
                <> · Période : {analyse.periodeDebut} à {analyse.periodeFin}</>
              )}
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Économies 2025
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatEuros(analyse.totalEconomie2025)}</div>
                <p className="text-xs text-muted-foreground mt-1">Sur la période analysée</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Économies 2026
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatEuros(analyse.totalEconomie2026)}</div>
                <p className="text-xs text-muted-foreground mt-1">Sur la période analysée</p>
              </CardContent>
            </Card>

            <Card className={analyse.impactTotal > 0 ? "border-green-200 bg-green-50" : analyse.impactTotal < 0 ? "border-red-200 bg-red-50" : ""}>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                  Impact total
                  <ImpactBadge impact={analyse.impactTotal} />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${analyse.impactTotal > 0 ? "text-green-700" : analyse.impactTotal < 0 ? "text-red-700" : ""}`}>
                  {formatEuros(Math.abs(analyse.impactTotal))}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Projection annuelle : {formatEuros(Math.abs(impactAnnuel))}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Table */}
          <Card>
            <CardHeader>
              <CardTitle>Détail par salarié</CardTitle>
              <CardDescription>
                Impact de la réforme pour chaque salarié sur la période analysée
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Salarié</TableHead>
                      <TableHead className="text-right">Rémunération brute</TableHead>
                      <TableHead className="text-right">Réduction 2025</TableHead>
                      <TableHead className="text-right">Réduction 2026</TableHead>
                      <TableHead className="text-right">Impact</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salaries.map((salarie) => (
                      <TableRow key={salarie.id}>
                        <TableCell className="font-medium">{salarie.nomSalarie}</TableCell>
                        <TableCell className="text-right">
                          {formatEuros(salarie.remunerationBrute)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatEuros(salarie.totalReduction2025)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatEuros(salarie.totalReduction2026)}
                        </TableCell>
                        <TableCell className={`text-right font-medium ${salarie.impact > 0 ? "text-green-700" : salarie.impact < 0 ? "text-red-700" : ""}`}>
                          {salarie.impact > 0 ? "+" : ""}
                          {formatEuros(salarie.impact)}
                        </TableCell>
                        <TableCell>
                          <ImpactBadge impact={salarie.impact} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Interpretation */}
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle>Interprétation des résultats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                <strong>Impact positif :</strong> La réforme entraîne une <strong>baisse des charges</strong> pour l'entreprise (économie).
              </p>
              <p>
                <strong>Impact négatif :</strong> La réforme entraîne une <strong>hausse des charges</strong> pour l'entreprise.
              </p>
              <p className="text-muted-foreground">
                Ces résultats sont calculés en appliquant la formule RGDU 2026 sur les données réelles de vos DSN. 
                La projection annuelle est une extrapolation basée sur le nombre de mois analysés.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
