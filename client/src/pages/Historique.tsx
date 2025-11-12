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
import { ArrowLeft, Calculator, Eye, FileText, TrendingDown, TrendingUp } from "lucide-react";
import { Link } from "wouter";

function formatEuros(centimes: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(centimes / 100);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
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

export default function Historique() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { data: analyses, isLoading } = trpc.dsn.mesAnalyses.useQuery(undefined, {
    enabled: isAuthenticated,
  });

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
              Vous devez être connecté pour accéder à l'historique.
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Calculator className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">{APP_TITLE}</span>
            </div>
          </div>
          <Button asChild>
            <Link href="/analyser">Nouvelle analyse</Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Title */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Mes analyses</h1>
            <p className="text-muted-foreground">
              Retrouvez l'historique de toutes vos analyses DSN
            </p>
          </div>

          {/* Analyses List */}
          {!analyses || analyses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <FileText className="h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Aucune analyse pour le moment</h3>
                <p className="text-muted-foreground mb-6">
                  Commencez par analyser vos fichiers DSN pour voir l'impact de la réforme 2026
                </p>
                <Button asChild>
                  <Link href="/analyser">Créer ma première analyse</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Historique des analyses</CardTitle>
                <CardDescription>
                  {analyses.length} analyse{analyses.length > 1 ? "s" : ""} effectuée{analyses.length > 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Période</TableHead>
                        <TableHead>Effectif</TableHead>
                        <TableHead className="text-right">Impact total</TableHead>
                        <TableHead></TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {analyses.map((analyse) => (
                        <TableRow key={analyse.id}>
                          <TableCell className="font-medium">
                            {formatDate(analyse.createdAt)}
                          </TableCell>
                          <TableCell>
                            {analyse.periodeDebut && analyse.periodeFin
                              ? `${analyse.periodeDebut} - ${analyse.periodeFin}`
                              : `${analyse.nombreDsn} fichier(s)`}
                          </TableCell>
                          <TableCell>{analyse.effectif}</TableCell>
                          <TableCell className={`text-right font-medium ${analyse.impactTotal > 0 ? "text-green-700" : analyse.impactTotal < 0 ? "text-red-700" : ""}`}>
                            {analyse.impactTotal > 0 ? "+" : ""}
                            {formatEuros(analyse.impactTotal)}
                          </TableCell>
                          <TableCell>
                            <ImpactBadge impact={analyse.impactTotal} />
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" asChild>
                              <Link href={`/resultat/${analyse.id}`}>
                                <Eye className="h-4 w-4 mr-2" />
                                Voir
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
