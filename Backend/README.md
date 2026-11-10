# Multi-Tenant Backend (Single Shared Database Architecture)

Production-grade, scalable multi-tenant backend built with **Node.js**, **Express.js**, **PostgreSQL**, and **Prisma ORM**.

---

## 🏛️ Architecture Overview

The system implements the **Single Shared Database with Tenant ID Isolation** pattern. All superadmins, companies, company admins, employees, and tenant business data (departments, projects, customers, items, contractors, suppliers) reside within **one single database**, differentiated by `tenant_id` foreign keys with cascading integrity.

```
                           ┌────────────────────────────┐
                           │      Incoming Request      │
                           └─────────────┬──────────────┘
                                         │
                    ┌────────────────────┴────────────────────┐
                    ▼                                         ▼
         /api/v1/master/...                        /api/v1/tenant/...
    [Super Admin Management]                   [Company Tenant APIs]
                    │                                         │
                    ▼                                         ▼
        ┌───────────────────────┐                 ┌───────────────────────┐
        │  Master Auth & RBAC   │                 │   Tenant Resolution   │
        └───────────┬───────────┘                 │(Slug / Subdomain / Hdr│
                    │                             └───────────┬───────────┘
                    │                                         ▼
                    │                             ┌───────────────────────┐
                    │                             │  Tenant Scoped Client │
                    │                             │  (Auto-injected       │
                    │                             │   tenant_id isolation)│
                    │                             └───────────┬───────────┘
                    │                                         │
                    │                                         ▼
                    │                             ┌───────────────────────┐
                    │                             │   Tenant Auth & RBAC  │
                    │                             │ (Cross-Tenant Guard)  │
                    │                             └───────────┬───────────┘
                    │                                         │
                    └────────────────────┬────────────────────┘
                                         ▼
                    ┌─────────────────────────────────────────┐
                    │     SINGLE SHARED DATABASE (Postgres)   │
                    │                                         │
                    │  [Platform Tables]                      │
                    │  - super_admins                         │
                    │  - companies (company registry & plans) │
                    │  - audit_logs                           │
                    │  - system_settings                      │
                    │                                         │
                    │  [Tenant Data Tables (keyed by tenant_id│
                    │  - users (company admins & users)       │
                    │  - departments                          │
                    │  - employees                            │
                    │  - customers                            │
                    │  - projects                             │
                    │  - project_assignments                  │
                    │  - suppliers                            │
                    │  - contractors                          │
                    │  - items                                │
                    │  - tenant_audit_logs                    │
                    └─────────────────────────────────────────┘
```

---

## 🔑 Key Features

- **Single Database Centralization**:
  - Super Admins, Companies, Admins, Employees, and resources all live together in one database.
  - Zero database-creation overhead when registering new companies.
  - Simplified backups, connection pooling, and global schema migrations (`npx prisma db push`).
- **Strict Tenant ID Partitioning**:
  - Every tenant table has a `tenant_id` column referencing `companies(id)` with `ON DELETE CASCADE`.
  - Automatic query-level scoping through Prisma extensions (`req.tenantDb` automatically injects `tenantId` into `create`, `findMany`, `findFirst`, `update`, `delete`, and `count`).
- **Tenant Identification Strategy**:
  - Header: `X-Tenant-Slug` or `X-Company-Slug`
  - Subdomain: `https://<slug>.yourdomain.com/`
  - Route / Query parameter fallback: `:companySlug` / `?companySlug=`
- **Security & RBAC**:
  - **Cross-tenant Token Replay Protection**: Tenant JWT tokens embed `companySlug`, preventing any token issued for Company A from accessing Company B.
  - Password hashing via `bcryptjs` (salt rounds: 12).
  - Input validation using `Zod` schemas.
  - Hardened headers via `Helmet` and configurable `CORS`.

---

## 📁 Directory Structure

```
Backend/
├── prisma/
│   └── schema.prisma         # Unified Single Database schema (SuperAdmin, Company, and all Tenant models)
├── src/
│   ├── config/
│   │   ├── env.js            # Environment schema validation (Zod)
│   │   └── constants.js      # Status enums, reserved slugs, pagination limits
│   ├── database/
│   │   ├── masterClient.js   # Single Prisma Client instance
│   │   ├── tenantManager.js  # Tenant-scoped client factory (automatic tenant_id query isolation)
│   │   └── provisioner.js    # Company & initial admin user initialization
│   ├── errors/               # Operational error classes
│   ├── middleware/
│   │   ├── errorHandler.js   # Centralized error handler
│   │   ├── requestLogger.js  # Request logging with latency and tenant slug
│   │   ├── validate.js       # Request validation middleware factory
│   │   ├── masterAuth.js     # Super Admin JWT verification & RBAC
│   │   ├── tenantResolver.js # Resolves tenant slug -> company context
│   │   ├── tenantDb.js       # Attaches tenant-scoped Prisma client (req.tenantDb)
│   │   └── tenantAuth.js     # Tenant JWT verification & role validation
│   ├── modules/
│   │   ├── master/           # Super Admin auth, company CRUD, system audit logs
│   │   └── tenant/           # Tenant auth, users, employees, customers, projects, items, etc.
│   └── scripts/
│       ├── seedMaster.js     # Seed initial Super Admin
│       ├── testTenantFlow.js # E2E verification test suite
│       └── migrateAllTenants.js # Multi-tenant status & migration verification
```

---

## 🚀 Setup & Execution

1. **Configure Environment Variables**:
   ```bash
   cp .env.example .env
   # Update DATABASE_URL with your PostgreSQL credentials
   ```

2. **Generate Prisma Client**:
   ```bash
   npm run prisma:generate
   ```

3. **Push Schema to PostgreSQL Database**:
   ```bash
   npm run prisma:push
   ```

4. **Seed Initial Super Admin**:
   ```bash
   npm run seed:master
   ```

5. **Start Backend Server**:
   ```bash
   npm run dev
   ```
