CREATE TABLE `analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`effectif` varchar(10) NOT NULL,
	`nombreDsn` int NOT NULL,
	`periodeDebut` varchar(7),
	`periodeFin` varchar(7),
	`totalEconomie2025` int NOT NULL,
	`totalEconomie2026` int NOT NULL,
	`impactTotal` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `salaries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`analyseId` int NOT NULL,
	`nomSalarie` varchar(255) NOT NULL,
	`remunerationBrute` int NOT NULL,
	`smicReference` int NOT NULL,
	`reductionGenerale` int NOT NULL,
	`reductionMaladie` int NOT NULL,
	`reductionAllocFam` int NOT NULL,
	`totalReduction2025` int NOT NULL,
	`totalReduction2026` int NOT NULL,
	`impact` int NOT NULL,
	CONSTRAINT `salaries_id` PRIMARY KEY(`id`)
);
