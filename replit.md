# Workspace

## Overview

pnpm workspace monorepo using TypeScript. The project now includes an AI grocery delivery mobile app backed by the shared Express API server and PostgreSQL.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Mobile app**: Expo + React Native (`artifacts/mobile`)
- **API framework**: Express 5 (`artifacts/api-server`)
- **Database**: PostgreSQL + Drizzle-ready shared DB package
- **Validation/API client**: OpenAPI + Orval generated client and Zod schemas
- **Build**: esbuild (API server), Expo build scripts (mobile)

## Current App

- **AI Grocery Delivery** (`artifacts/mobile`) is a mobile-first grocery app inspired by quick-commerce flows.
- Features include email/password signup/login, categories, product search/listing, cart quantity controls, checkout with mock payment, order history, admin product CRUD, and AI cart building.
- The AI order endpoint (`POST /api/ai-order`) uses intent heuristics for demo-friendly suggestions and returns product selections from the database. The mobile app adds suggestions to cart and asks the user to review before placing an order.
- The API server creates required PostgreSQL tables on startup and seeds sample grocery products if the catalog is empty.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/mobile run dev` — run the Expo mobile app

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
