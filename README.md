# Multi-Tenant Construction Platform (BuildPro)

This repository contains:
1. **[Backend](file:///c:/Praveen/pixar/builder/Backend)**: Multi-tenant backend system with a Super Admin, dynamic dedicated PostgreSQL database-per-tenant provisioning, Prisma ORM, and RBAC.
2. **[Frontend](file:///c:/Praveen/pixar/builder/Frontend)**: BuildPro web application.

---

## Backend Quick Start

```bash
cd Backend
npm install
npm run prisma:generate
npm run prisma:master:push
npm run seed:master
npm run dev
```

Run automated multi-tenant integration tests:
```bash
npm test
```

For detailed backend architecture and API reference, see [Backend/README.md](file:///c:/Praveen/pixar/builder/Backend/README.md).

---

## Frontend Quick Start

```bash
cd Frontend
npm install
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173.
Sign-in accounts are listed in [Frontend/README.md](file:///c:/Praveen/pixar/builder/Frontend/README.md).
