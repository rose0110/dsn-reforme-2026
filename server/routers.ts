import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { parseDSN } from "./dsnParser";

export const appRouter = router({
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
    extraire: publicProcedure
      .input(z.object({
        contenuDSN: z.string(),
      }))
      .mutation(async ({ input }) => {
        const result = await parseDSN(input.contenuDSN);
        
        const salaries = Array.from(result.salaries.values()).map(s => ({
          nomSalarie: s.nomSalarie,
          remunerationBrute: s.remunerationBrute / 100,
          smicReference: s.smicReference / 100,
          reductionGenerale: s.reductionGenerale / 100,
          reductionRetraiteComp: s.reductionRetraiteComp / 100,
          reductionMaladie: s.reductionMaladie / 100,
          reductionAllocationsFamiliales: s.reductionAllocationsFamiliales / 100,
          totalReductions: s.totalReductions / 100,
          reduction2026: s.reduction2026 / 100,
          difference2026: s.difference2026 / 100,
        }));
        
        return {
          salaries,
          tauxFNAL: result.tauxFNAL,
          periode: result.periode,
          nombreSalaries: result.nombreSalaries,
          siren: result.entreprise?.siren || null,
          entreprise: result.entreprise || null,
        };
      }),
    
    genererRapport: publicProcedure
      .input(z.object({
        entreprise: z.object({
          siren: z.string().nullable(),
          nicSiege: z.string().nullable(),
          siret: z.string().nullable(),
          raisonSociale: z.string().nullable(),
          codeApe: z.string().nullable(),
          adresse: z.object({
            voie: z.string().nullable(),
            complement: z.string().nullable(),
            codePostal: z.string().nullable(),
            ville: z.string().nullable(),
            codePays: z.string().nullable(),
          }),
        }),
        nombreMois: z.number(),
        nombreSalaries: z.number(),
        totalReductions2025: z.number(),
        totalReductions2026: z.number(),
        difference: z.number(),
        pourcentageVariation: z.number(),
        top10Salaries: z.array(z.object({
          nomSalarie: z.string(),
          prenomSalarie: z.string(),
          remunerationBrute: z.number(),
          smicReference: z.number(),
          reductionSS: z.number(),
          reductionRetraite: z.number(),
          reductionMaladie: z.number(),
          reductionAF: z.number(),
          totalReductions: z.number(),
          reduction2026: z.number(),
          difference2026: z.number(),
        })),
        periodeDebut: z.string(),
        periodeFin: z.string(),
        monthlyData: z.array(z.object({
          month: z.string(),
          reductions2025: z.number(),
          reductions2026: z.number(),
        })).optional(),
      }))
      .mutation(async ({ input }) => {
        const { generateReport } = await import('./reportGenerator');
        const buffer = await generateReport(input);
        
        return {
          success: true,
          data: buffer.toString('base64'),
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
