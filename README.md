# Airbus Customer Services — Digital Workplace

Catalogue d'applications web style Netflix pour le département **Customer Services** (SIM) d'Airbus. Une application migrée apparaît automatiquement dès qu'elle expose un manifeste `workplace.yaml` et le topic GitHub `airbus-workplace`.

## Stack

| Partie | Techno |
| --- | --- |
| `apps/web` | React + Vite + TypeScript + Framer Motion |
| `apps/api` | Node.js + Express + TypeScript |
| `packages/shared` | Types + schéma Zod du manifeste |
| Auth | LDAP (ldapts / LDAPS) ou mode démo |
| Catalogue | Octokit (org + topic) + webhook HMAC + sync périodique |

Monorepo **npm workspaces**.

## Démarrage rapide (mode démo)

```bash
cp .env.example .env
npm install
npm run build
npm run dev:api   # http://localhost:4000
npm run dev:web   # http://localhost:5173
```

Identifiants démo : `demo` / `demo` (`AUTH_MODE=demo`, `CATALOG_MODE=demo`).

## Scripts

```bash
npm run build      # shared → api → web
npm run test       # Vitest (shared, api, web)
npm run test:e2e   # Playwright (login + filtres en démo)
npm run lint       # typecheck workspaces
```

## Convention `workplace.yaml`

Chaque application vit dans **son propre dépôt** GitHub, au sein d'une organisation.

1. Ajouter `workplace.yaml` à la racine (schéma validé par Zod).
2. Ajouter le topic `airbus-workplace`.
3. Renseigner au minimum : `name`, `description`, `department`, `subDepartment`, `url`, `owner`.

Voir le template : [`templates/app-template/`](./templates/app-template/).

### Onboarding d'une nouvelle appli

1. Créer le dépôt depuis le template (ou y copier le manifeste).
2. Remplir `workplace.yaml` et pousser sur la branche par défaut.
3. Ajouter le topic `airbus-workplace`.
4. Le webhook d'organisation (ou la synchro périodique) met à jour le cache — **aucun changement** dans ce site.

### Webhook GitHub (org-level)

Configurer un webhook organisation vers `POST /api/webhooks/github` avec secret `GITHUB_WEBHOOK_SECRET`, événements :

- `repository` (created / deleted / archived / publicized / edited — topics)
- `push` sur la branche par défaut touchant `workplace.yaml` ou `README`

La signature `X-Hub-Signature-256` (HMAC SHA-256) est vérifiée.

## Authentification LDAP

`AUTH_MODE=ldap` active LDAPS via un compte de service puis bind utilisateur. Les groupes LDAP sont lus et exposés dans la session.

Variables principales (voir `.env.example`) :

- `LDAP_URL`, `LDAP_BASE_DN`
- `LDAP_BIND_DN`, `LDAP_BIND_PASSWORD`
- `LDAP_USER_SEARCH_BASE`, `LDAP_USER_SEARCH_FILTER`
- `LDAP_GROUP_SEARCH_BASE`, `LDAP_GROUP_SEARCH_FILTER`

Session : cookie httpOnly signé, rate limit login, Helmet, CSRF (`x-csrf-token`).

### OpenLDAP local (Docker Compose)

```bash
docker compose up openldap
# puis AUTH_MODE=ldap avec LDAP_URL=ldaps://localhost:636
# utilisateur bootstrap : jdoe / password
```

## Catalogue GitHub

`CATALOG_MODE=github` + `GITHUB_ORG` + (`GITHUB_TOKEN` **ou** GitHub App : `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID`, `GITHUB_APP_PRIVATE_KEY`).

## Interface

- Charte Airbus : bleu `#00205B`, bleu clair `#00A3E0`, tokens CSS centralisés
- **Thème sombre natif par défaut** (indépendant du thème système), bascule clair/sombre persistée (`localStorage`)
- Atmosphère : aurora animée, grain, particules canvas / silhouettes avions
- Glassmorphism, glows néon, curseur lumineux, boutons magnétiques
- Héros plein écran (parallax + reveal lettre à lettre), cartes tilt 3D + spotlight, rails Netflix
- Transitions de page Framer Motion, stagger, compteurs animés
- Filtres : département, sous-département, tags, statut, recherche — état dans l'URL
- `prefers-reduced-motion` (version simplifiée), contraste WCAG AA visé
- Responsive tablette/smartphone : safe areas, cibles tactiles ≥ 44px, inputs 16px (pas de zoom iOS), overflow contenu contenu, dégradation tactile des effets hover (tilt/spotlight/curseur/magnétique), aurora/particules allégées
- Logo placeholder à remplacer par l'asset officiel
- Tests Playwright multi-viewports : iPhone 390×844, Android 360×740, iPad 820×1180 / paysage

## Docker Compose

```bash
docker compose up --build
```

Services : `api`, `web` (nginx + proxy `/api`), `openldap` (dev).

## Infos manquantes côté Airbus

À fournir pour la prod :

- URL LDAPS et base DN / filtres exacts
- Organisation GitHub et credentials (token ou GitHub App) + secret webhook
- Logo et polices officielles Airbus (remplacer le placeholder et IBM Plex)

## Licence

Usage interne Airbus / Customer Services.
