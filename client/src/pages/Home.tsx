import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE, getLoginUrl } from "@/const";
import { AlertCircle, ArrowRight, Calculator, FileText, TrendingDown, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">{APP_TITLE}</span>
          </div>
          {!isAuthenticated && (
            <Button asChild>
              <a href={getLoginUrl()}>Se connecter</a>
            </Button>
          )}
          {isAuthenticated && (
            <Button asChild>
              <Link href="/analyser">
                Nouvelle analyse <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-16 md:py-24">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <AlertCircle className="h-4 w-4" />
            Réforme 2026 : Anticipez l'impact
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Simulez l'impact de la réforme des cotisations patronales
          </h1>
          <p className="text-xl text-muted-foreground">
            À partir du 1er janvier 2026, la réduction générale des cotisations patronales évolue. 
            Analysez vos fichiers DSN pour estimer précisément l'impact financier sur votre entreprise.
          </p>
          {!isAuthenticated ? (
            <Button size="lg" asChild className="mt-4">
              <a href={getLoginUrl()}>
                Commencer l'analyse <ArrowRight className="ml-2 h-5 w-5" />
              </a>
            </Button>
          ) : (
            <Button size="lg" asChild className="mt-4">
              <Link href="/analyser">
                Analyser mes DSN <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="container pb-16 md:pb-24">
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card>
            <CardHeader>
              <FileText className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Upload DSN</CardTitle>
              <CardDescription>
                Importez un ou plusieurs fichiers DSN pour une analyse complète sur plusieurs mois
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Calculator className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Calcul précis</CardTitle>
              <CardDescription>
                Simulation basée sur la formule officielle RGDU 2026 avec comparaison au système actuel
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <TrendingDown className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Impact détaillé</CardTitle>
              <CardDescription>
                Visualisez l'impact global et par salarié pour anticiper vos budgets 2026
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* What's changing */}
      <section className="container pb-16 md:pb-24">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Les changements clés de la réforme 2026
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">📋</span>
                  Fusion des dispositifs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  La réduction générale, la réduction maladie et la réduction allocations familiales 
                  fusionnent en une <strong>Réduction Générale Dégressive Unique (RGDU)</strong>.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="text-2xl">📈</span>
                  Extension du plafond
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  La réduction s'appliquera aux salaires <strong>jusqu'à 3 SMIC</strong> 
                  (contre 1,6 SMIC actuellement), avec une dégressivité renforcée.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                  Gagnants potentiels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Les salaires <strong>entre 1,9 et 3 SMIC</strong> pourraient bénéficier 
                  d'économies de charges grâce à la nouvelle formule.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                  Vigilance requise
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Les salaires <strong>entre 1,6 et 1,9 SMIC</strong> pourraient subir 
                  une hausse de charges. Une analyse s'impose.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      {!isAuthenticated && (
        <section className="container pb-24">
          <Card className="max-w-3xl mx-auto bg-primary text-primary-foreground">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl">Prêt à anticiper 2026 ?</CardTitle>
              <CardDescription className="text-primary-foreground/80 text-lg">
                Connectez-vous pour analyser vos fichiers DSN et obtenir une estimation précise de l'impact financier.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button size="lg" variant="secondary" asChild>
                <a href={getLoginUrl()}>
                  Commencer gratuitement <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>
            Outil de simulation basé sur le décret du 4 septembre 2025 relatif à la réforme 
            de la réduction générale des cotisations patronales.
          </p>
        </div>
      </footer>
    </div>
  );
}
