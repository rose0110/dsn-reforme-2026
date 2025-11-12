import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Table pour stocker les analyses DSN effectuées
 */
export const analyses = mysqlTable("analyses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  effectif: varchar("effectif", { length: 10 }).notNull(), // "<50" ou ">=50"
  nombreDsn: int("nombreDsn").notNull(), // Nombre de fichiers DSN analysés
  periodeDebut: varchar("periodeDebut", { length: 7 }), // Format "YYYY-MM"
  periodeFin: varchar("periodeFin", { length: 7 }), // Format "YYYY-MM"
  totalEconomie2025: int("totalEconomie2025").notNull(), // En centimes d'euros
  totalEconomie2026: int("totalEconomie2026").notNull(), // En centimes d'euros
  impactTotal: int("impactTotal").notNull(), // En centimes d'euros (2026 - 2025)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Analyse = typeof analyses.$inferSelect;
export type InsertAnalyse = typeof analyses.$inferInsert;

/**
 * Table pour stocker les résultats détaillés par salarié
 */
export const salaries = mysqlTable("salaries", {
  id: int("id").autoincrement().primaryKey(),
  analyseId: int("analyseId").notNull(),
  nomSalarie: varchar("nomSalarie", { length: 255 }).notNull(),
  remunerationBrute: int("remunerationBrute").notNull(), // En centimes d'euros
  smicReference: int("smicReference").notNull(), // En centimes d'euros
  reductionGenerale: int("reductionGenerale").notNull(), // En centimes d'euros
  reductionMaladie: int("reductionMaladie").notNull(), // En centimes d'euros
  reductionAllocFam: int("reductionAllocFam").notNull(), // En centimes d'euros
  totalReduction2025: int("totalReduction2025").notNull(), // En centimes d'euros
  totalReduction2026: int("totalReduction2026").notNull(), // En centimes d'euros
  impact: int("impact").notNull(), // En centimes d'euros (2026 - 2025)
});

export type Salarie = typeof salaries.$inferSelect;
export type InsertSalarie = typeof salaries.$inferInsert;