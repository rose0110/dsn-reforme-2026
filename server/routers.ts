import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  dsn: router({
    // Upload et analyse de fichiers DSN
    analyser: protectedProcedure
      .input(z.object({
        fichiersDSN: z.array(z.string()), // Contenu des fichiers DSN
        effectif: z.enum(["<50", ">=50"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const { parseDSN, aggregateDSNData } = await import('./dsnParser');
        const { calculerImpactGlobal } = await import('./calculReforme');
        const { createAnalyse, createSalaries } = await import('./db');
        
        // Parser chaque fichier DSN
        const dsnResults = input.fichiersDSN.map(content => parseDSN(content));
        
        // Agréger les données
        const { salariesAggreges, tauxFNAL, periodeDebut, periodeFin } = aggregateDSNData(dsnResults);
        
        // Déterminer l'effectif
        const effectifMoins50 = input.effectif === "<50";
        
        // Convertir la Map en Array pour le calcul
        const salariesArray = Array.from(salariesAggreges.values());
        
        // Calculer l'impact
        const impact = calculerImpactGlobal(salariesArray, effectifMoins50);
        
        // Sauvegarder l'analyse
        const analyseId = await createAnalyse({
          userId: ctx.user.id,
          effectif: input.effectif,
          nombreDsn: input.fichiersDSN.length,
          periodeDebut: periodeDebut || undefined,
          periodeFin: periodeFin || undefined,
          totalEconomie2025: impact.totalEconomie2025,
          totalEconomie2026: impact.totalEconomie2026,
          impactTotal: impact.impactTotal,
        });
        
        // Sauvegarder les détails des salariés
        const salariesData = impact.salaries.map(s => ({
          analyseId: Number(analyseId),
          nomSalarie: s.nomSalarie,
          remunerationBrute: s.remunerationBrute,
          smicReference: s.smicReference,
          reductionGenerale: s.reductionGenerale,
          reductionMaladie: s.reductionMaladie,
          reductionAllocFam: s.reductionAllocFam,
          totalReduction2025: s.totalReduction2025,
          totalReduction2026: s.totalReduction2026,
          impact: s.impact,
        }));
        
        await createSalaries(salariesData);
        
        return {
          analyseId: Number(analyseId),
          impact,
        };
      }),
    
    // Récupérer les analyses d'un utilisateur
    mesAnalyses: protectedProcedure.query(async ({ ctx }) => {
      const { getAnalysesByUserId } = await import('./db');
      return await getAnalysesByUserId(ctx.user.id);
    }),
    
    // Récupérer le détail d'une analyse
    detailAnalyse: protectedProcedure
      .input(z.object({ analyseId: z.number() }))
      .query(async ({ ctx, input }) => {
        const { getAnalyseById, getSalariesByAnalyseId } = await import('./db');
        
        const analyse = await getAnalyseById(input.analyseId);
        if (!analyse) {
          throw new Error("Analyse non trouvée");
        }
        
        // Vérifier que l'utilisateur est propriétaire
        if (analyse.userId !== ctx.user.id) {
          throw new Error("Accès refusé");
        }
        
        const salaries = await getSalariesByAnalyseId(input.analyseId);
        
        return {
          analyse,
          salaries,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
