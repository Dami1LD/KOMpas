# KOMpas

Plan d'allure par tronçon de 100 m pour un segment Strava de course à pied, à partir d'un temps cible, comparé à son meilleur effort.

## Structure

```
apps/api            NestJS
apps/web            React + Vite
packages/domain     logique métier pure (pacing/ : Minetti, tronçons)
packages/contracts  types et schémas zod partagés
docker-compose.yml  PostgreSQL local
```

## Démarrage

```bash
pnpm install
pnpm db:up
pnpm dev:api   # :3000
pnpm dev:web   # :5173
```
