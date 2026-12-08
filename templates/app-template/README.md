# Template d'application Workplace

Ce dossier est un modèle pour migrer une application web Customer Services vers le catalogue **Airbus Workplace**.

## Convention

1. **Un dépôt GitHub = une application** dans l'organisation cible.
2. Placez un fichier `workplace.yaml` à la **racine** du dépôt (voir l'exemple fourni).
3. Ajoutez le topic GitHub `airbus-workplace` au dépôt.
4. Publiez l'application (URL `url` du manifeste accessible aux utilisateurs Workplace).

Le catalogue Discovery de Workplace liste les dépôts de l'organisation portant ce topic, lit `workplace.yaml` sur la branche par défaut, valide le schéma (Zod) et met en cache le résultat. Un webhook d'organisation + une synchro périodique maintiennent le cache à jour.

## Champs `workplace.yaml`

| Champ | Obligatoire | Description |
| --- | --- | --- |
| `name` | oui | Nom affiché |
| `description` | oui | Description métier |
| `department` | oui | Ex. `Customer Services` (extensible) |
| `subDepartment` | oui | Ex. `SIM`, `Training` |
| `tags` | non | Liste de mots-clés |
| `url` | oui | URL de lancement |
| `owner` | oui | Équipe / boîte mail fonctionnelle |
| `logo` | non | Chemin ou URL du logo |
| `screenshots` | non | Chemins ou URLs |
| `status` | non | `active` (défaut), `beta`, `deprecated`, `maintenance` |

## Onboarding d'une nouvelle application

1. Créer le dépôt depuis ce template (ou y copier `workplace.yaml`).
2. Remplir le manifeste et committer sur la branche par défaut.
3. Ajouter le topic `airbus-workplace`.
4. Vérifier l'apparition dans Workplace après webhook / synchro (mode `CATALOG_MODE=github`).

Aucun changement n'est requis dans le code du site Workplace.
