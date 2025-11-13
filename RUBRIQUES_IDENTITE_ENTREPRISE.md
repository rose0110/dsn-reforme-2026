# Rubriques DSN - Identité de l'Entreprise

## Objectif
Extraire les informations d'identification de l'entreprise depuis les fichiers DSN.

## Rubriques à extraire (Bloc S21.G00.06 - Entreprise)

Selon la norme NEODeS, les informations d'identité de l'entreprise se trouvent dans le bloc **S21.G00.06** :

### Rubriques principales

| Rubrique | Nom | Type | Description |
|----------|-----|------|-------------|
| **S21.G00.06.001** | SIREN | Texte (9) | Numéro SIREN de l'entreprise (9 chiffres) |
| **S21.G00.06.002** | NIC du siège | Texte (5) | Numéro Interne de Classement du siège social |
| **S21.G00.06.003** | Code APEN | Texte (6) | Code APE de l'entreprise (NAF) |
| **S21.G00.06.015** | Raison sociale | Texte (100) | Dénomination sociale de l'entreprise |

### Rubriques d'adresse (Bloc S21.G00.06.007 - Adresse du siège)

| Rubrique | Nom | Type | Description |
|----------|-----|------|-------------|
| **S21.G00.06.007.001** | Numéro, extension, libellé de voie | Texte (32) | Numéro et nom de la rue |
| **S21.G00.06.007.002** | Complément de la localisation | Texte (32) | Complément d'adresse |
| **S21.G00.06.007.003** | Code postal | Texte (5) | Code postal |
| **S21.G00.06.007.004** | Localité | Texte (32) | Ville |
| **S21.G00.06.007.005** | Code pays | Texte (5) | Code pays (ex: 99100 pour France) |

## Structure de données à créer

```typescript
interface EntrepriseInfo {
  siren: string;              // S21.G00.06.001
  nicSiege: string;           // S21.G00.06.002
  siret: string;              // SIREN + NIC
  raisonSociale: string;      // S21.G00.06.015
  codeApe: string;            // S21.G00.06.003
  adresse: {
    voie: string;             // S21.G00.06.007.001
    complement: string;       // S21.G00.06.007.002
    codePostal: string;       // S21.G00.06.007.003
    ville: string;            // S21.G00.06.007.004
    codePays: string;         // S21.G00.06.007.005
  };
}
```

## Format dans le fichier DSN

Exemple de lignes DSN :
```
S21.G00.06.001,123456789
S21.G00.06.002,00010
S21.G00.06.003,6202A
S21.G00.06.015,MA SOCIETE EXEMPLE SAS
S21.G00.06.007.001,10 RUE DE LA PAIX
S21.G00.06.007.003,75001
S21.G00.06.007.004,PARIS
S21.G00.06.007.005,99100
```

## Prochaines étapes

1. ✅ Identifier les rubriques nécessaires
2. ⏳ Modifier le parser DSN pour extraire ces informations
3. ⏳ Créer l'interface TypeScript
4. ⏳ Stocker les données dans une variable
5. ⏳ Tester avec un fichier DSN réel
