import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { APP_TITLE, getLoginUrl } from "@/const";
import { AlertCircle, ArrowLeft, Calculator, FileUp, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function Analyser() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [fichiers, setFichiers] = useState<File[]>([]);
  const [effectif, setEffectif] = useState<"<50" | ">=50">("<50");
  const [uploading, setUploading] = useState(false);

  const analyserMutation = trpc.dsn.analyser.useMutation({
    onSuccess: (data) => {
      toast.success("Analyse terminée avec succès !");
      setLocation(`/resultat/${data.analyseId}`);
    },
    onError: (error) => {
      toast.error(`Erreur lors de l'analyse : ${error.message}`);
      setUploading(false);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFichiers((prev) => [...prev, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFichiers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (fichiers.length === 0) {
      toast.error("Veuillez sélectionner au moins un fichier DSN");
      return;
    }

    setUploading(true);

    try {
      // Lire le contenu de chaque fichier
      const fichiersContenu = await Promise.all(
        fichiers.map((file) => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string);
            reader.onerror = reject;
            reader.readAsText(file);
          });
        })
      );

      // Lancer l'analyse
      analyserMutation.mutate({
        fichiersDSN: fichiersContenu,
        effectif,
      });
    } catch (error) {
      toast.error("Erreur lors de la lecture des fichiers");
      setUploading(false);
    }
  };

  if (authLoading) {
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
              Vous devez être connecté pour accéder à l'outil d'analyse.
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
          <Button variant="outline" asChild>
            <Link href="/historique">Mes analyses</Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Title */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold">Analyser vos fichiers DSN</h1>
            <p className="text-muted-foreground">
              Importez vos fichiers DSN pour calculer l'impact de la réforme 2026
            </p>
          </div>

          {/* Info Alert */}
          <Card className="border-primary/50 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <AlertCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium">Comment utiliser cet outil ?</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Téléchargez vos fichiers DSN (format .txt ou .dsn)</li>
                    <li>Vous pouvez analyser plusieurs mois en une seule fois</li>
                    <li>Indiquez l'effectif de votre entreprise</li>
                    <li>L'outil calculera automatiquement l'impact par salarié et au global</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileUp className="h-5 w-5" />
                  Fichiers DSN
                </CardTitle>
                <CardDescription>
                  Sélectionnez un ou plusieurs fichiers DSN à analyser
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
                  <input
                    type="file"
                    id="dsn-files"
                    multiple
                    accept=".txt,.dsn"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="dsn-files"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    <Upload className="h-10 w-10 text-muted-foreground" />
                    <span className="font-medium">Cliquez pour sélectionner des fichiers</span>
                    <span className="text-sm text-muted-foreground">
                      Formats acceptés : .txt, .dsn
                    </span>
                  </label>
                </div>

                {/* File List */}
                {fichiers.length > 0 && (
                  <div className="space-y-2">
                    <Label>Fichiers sélectionnés ({fichiers.length})</Label>
                    <div className="space-y-2">
                      {fichiers.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-muted rounded-lg"
                        >
                          <span className="text-sm font-medium truncate">{file.name}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(index)}
                            disabled={uploading}
                          >
                            Retirer
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Effectif */}
            <Card>
              <CardHeader>
                <CardTitle>Effectif de l'entreprise</CardTitle>
                <CardDescription>
                  Cette information influence le calcul de la réduction
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={effectif} onValueChange={(v) => setEffectif(v as "<50" | ">=50")} disabled={uploading}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="<50" id="moins-50" />
                    <Label htmlFor="moins-50" className="cursor-pointer">
                      Moins de 50 salariés
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value=">=50" id="plus-50" />
                    <Label htmlFor="plus-50" className="cursor-pointer">
                      50 salariés et plus
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Submit */}
            <Button type="submit" size="lg" className="w-full" disabled={uploading || fichiers.length === 0}>
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyse en cours...
                </>
              ) : (
                <>
                  <Calculator className="mr-2 h-5 w-5" />
                  Lancer l'analyse
                </>
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
