# Multi-Tenant Backend (Database-Per-Tenant Architecture)

Production-grade, scalable multi-tenant backend built with **Node.js**, **Express.js**, **PostgreSQL**, and **Prisma ORM**.

---

## 🏛️ Architecture Overview

The system implements the **Database-per-Tenant** pattern, providing physical isolation of customer data, independent scalability, and strict security compliance.

```
                           ┌────────────────────────────┐
                           │      Incoming Request      │
                           └─────────────┬──────────────┘
                                         │
                    ┌────────────────────┴────────────────────┐
                    ▼                                         ▼
         /api/v1/master/...                        /api/v1/tenant/...
    [Super Admin Management]                   [Company Isolated APIs]
                    │                                         │
                    ▼                                         ▼
        ┌───────────────────────┐                 ┌───────────────────────┐
        │  Master Auth & RBAC   │                 │   Tenant Resolution   │
        └───────────┬───────────┘                 │(Slug / Subdomain / Hdr│
                    │                             └───────────┬───────────┘
                    ▼                                         ▼
        ┌───────────────────────┐                 ┌───────────────────────┐
        │    Master Database    │                 │  Tenant Connection    │
        │ (multi_tenant_master) │                 │   Pool & LRU Cache    │
        │                       │                 └───────────┬───────────┘
        │ - Super Admins        │                             │
        │ - Company Registry    │                             ▼
        │ - DB Connection Info  │                 ┌───────────────────────┐
        │ - Status & Plans      │                 │   Tenant Auth & RBAC  │
        │ - Audit Logs          │                 │ (Cross-Tenant Guard)  │
        └───────────┬───────────┘                 └───────────┬───────────┘
                    │                                         │
         Company Creation Flow                                ▼
                    │                             ┌───────────────────────┐
                    ▼                             │ Tenant DB (Postgres)  │
        ┌───────────────────────┐                 │  (tenant_<company>)   │
        │ Provisioning Engine   │                 │                       │
        │ 1. CREATE DATABASE    │                 │ - Users & Roles       │
        │ 2. Migrate Schema     │                 │ - Departments         │
        │ 3. Seed Admin User    ├────────────────►│ - Projects            │
        │ 4. Activate in Master │                 │ - Tenant Audit Trail  │
        └───────────────────────┘                 └───────────────────────┘
```

---

## 🔑 Key Features

- **Master Database Centralization**:
  - Centralized company lifecycle management (provision, view, update, suspend, activate, delete).
  - Super Admin credentials with bcrypt hashing and JWT authentication.
  - Granular audit logging for every administrative action.
- **Dynamic Database Provisioning**:
  - Automatically provisions a dedicated PostgreSQL database when a company is created.
  - Automatically migrates the tenant schema into the new database.
  - Automatically seeds the initial Company Administrator.
  - Rollback safety: automatically drops partial databases if any step fails.
- **Dynamic Connection Management & Pooling**:
  - Dynamic `PrismaClient` caching keyed by tenant slug.
  - LRU (Least Recently Used) cache eviction preventing connection exhaustion when scaling to hundreds/thousands of tenants.
  - Periodic idle client cleanup.
- **Tenant Identification Strategy**:
  - Header: `X-Tenant-Slug` or `X-Company-Slug`
  - Subdomain: `https://<slug>.yourdomain.com/`
  - Route / Query parameter fallback: `:companySlug` / `?companySlug=`
- **Security & RBAC**:
  - **Cross-tenant Token Replay Protection**: Tenant JWT tokens embed `companySlug`, rejecting any attempt to access another company's data.
  - Password hashing via `bcryptjs` (salt rounds: 12).
  - Input validation using `Zod` schemas.
  - Hardened headers via `Helmet` and configurable `CORS`.
- **Tenant Database Migrations**:
  - `npm run migrate:tenants`: Iterates through all registered tenant databases in the Master DB and applies schema updates across the entire fleet.

---

## 📁 Directory Structure

```
Backend/
├── prisma/
│   ├── master/
│   │   └── schema.prisma         # Master DB schema (companies, super_admins, audit_logs)
│   └── tenant/
│       └── schema.prisma         # Tenant DB template schema (users, departments, projects)
├── src/
│   ├── config/
│   │   ├── env.js                # Environment schema validation (Zod)
│   │   └── constants.js          # Status enums, reserved slugs, pagination limits
│   ├── database/
│   │   ├── masterClient.js       # Master PrismaClient singleton
│   │   ├── tenantManager.js      # LRU connection cache & dynamic tenant client factory
│   │   ├── provisioner.js        # Dedicated DB creation, schema DDL, rollback & drop
│   │   └── tenantSchemaSql.js    # PostgreSQL DDL for tenant schema initialization
│   ├── errors/                   # Custom operational error classes (400, 401, 403, 404, 409, 422)
│   ├── middleware/
│   │   ├── errorHandler.js       # Centralized error handler with Prisma & JWT error handling
│   │   ├── requestLogger.js      # Request logging with latency and tenant slug
│   │   ├── validate.js           # Request validation middleware factory
│   │   ├── masterAuth.js         # Super Admin JWT verification & RBAC
│   │   ├── tenantResolver.js     # Extracts slug & validates company status in Master DB
│   │   ├── tenantDb.js           # Injects cached tenant PrismaClient to req.tenantDb
│   │   └── tenantAuth.js         # Tenant JWT verification & role validation
│   ├── modules/
│   │   ├── master/
│   │   │   ├── auth/             # Super Admin login, profile, change password
│   │   │   ├── companies/        # CRUD, suspend, activate, drop database
│   │   │   ├── audit/            # Centralized system audit logs
│   │   │   └── master.routes.js  # Mounted at /api/v1/master
│   │   └── tenant/
│   │       ├── auth/             # Company user login, profile
│   │       ├── users/            # Tenant user management
│   │       ├── departments/      # Tenant departments
│   │       ├── projects/         # Tenant projects
│   │       ├── profile/          # Tenant company profile & resource usage
│   │       └── tenant.routes.js  # Mounted at /api/v1/tenant
│   ├── scripts/
│   │   ├── seedMaster.js         # Seeds default Super Admin
│   │   ├── migrateAllTenants.js  # Migrates all registered tenant databases
│   │   └── testTenantFlow.js     # Automated 12-step E2E integration test suite
│   ├── app.js                    # Express app definition & route configuration
│   └── index.js                  # Entrypoint with graceful shutdown & DB verification
├── .env.example
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js >= 18.x
- PostgreSQL server running locally or accessible via network

### 2. Environment Configuration
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

Ensure `MASTER_DATABASE_URL` points to your PostgreSQL server:
```env
PORT=5000
NODE_ENV=development

PG_HOST=localhost
PG_PORT=5432
PG_USER=postgres
PG_PASSWORD=your_password

MASTER_DATABASE_URL=postgresql://postgres:your_password@localhost:5432/multi_tenant_master?schema=public
MASTER_JWT_SECRET=super_admin_jwt_secret_change_in_production_983749823472
TENANT_JWT_SECRET=tenant_user_jwt_secret_change_in_production_109283019283
```

### 3. Initialize Master Database
Generate the Prisma clients and push the schema to PostgreSQL:
```bash
# Generate both master and tenant Prisma clients
npm run prisma:generate

# Sync Master database schema
npm run prisma:master:push

# Seed the initial Super Admin
npm run seed:master
```

Default Super Admin credentials:
- **Email**: `superadmin@platform.com`
- **Password**: `SuperAdmin@Secure123!`

### 4. Run Development Server
```bash
npm run dev
# Or production mode
npm start
```

### 5. Run the Automated Test Suite
```bash
npm test
```
The test suite automatically executes:
1. Master DB & system health checks
2. Super Admin login
3. Automatic tenant database creation & schema configuration
4. Company Administrator login
5. Business operations (Departments, Users, Projects)
6. Secondary tenant creation (Separate database)
7. Physical data isolation verification (Company 2 cannot see Company 1 data)
8. Cross-tenant token replay attack rejection (403 Forbidden)
9. Company suspension lifecycle (immediate 403 Forbidden)
10. Company reactivation lifecycle (restores access with intact data)
11. Centralized audit logging verification
12. Database cleanup and teardown

---

## 📡 API Reference

### Health Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Basic service health |
| `GET` | `/health/master` | Master Database connectivity & tenant count |
| `GET` | `/health/tenant/:slug` | Specific tenant database connectivity & latency |

---

### Master APIs (`/api/v1/master`)

#### Super Admin Login
```http
POST /api/v1/master/auth/login
Content-Type: application/json

{
  "email": "superadmin@platform.com",
  "password": "SuperAdmin@Secure123!"
}
```

#### Provision New Company (Automatically creates dedicated PostgreSQL database)
```http
POST /api/v1/master/companies
Authorization: Bearer <SUPER_ADMIN_JWT>
Content-Type: application/json

{
  "name": "Acme Industries",
  "slug": "acme",
  "description": "Manufacturing & distribution",
  "adminEmail": "admin@acme.com",
  "adminPassword": "CompanyAdminPass123!",
  "adminFirstName": "John",
  "adminLastName": "Doe",
  "plan": "ENTERPRISE",
  "maxUsers": 250
}
```

#### List Companies
```http
GET /api/v1/master/companies?page=1&limit=20&status=ACTIVE&search=acme
Authorization: Bearer <SUPER_ADMIN_JWT>
```

#### Get Company Details & Database Health
```http
GET /api/v1/master/companies/acme
Authorization: Bearer <SUPER_ADMIN_JWT>
```

#### Suspend Company
```http
POST /api/v1/master/companies/acme/suspend
Authorization: Bearer <SUPER_ADMIN_JWT>
Content-Type: application/json

{
  "reason": "Payment overdue for invoices"
}
```

#### Activate Company
```http
POST /api/v1/master/companies/acme/activate
Authorization: Bearer <SUPER_ADMIN_JWT>
```

#### Delete Company
```http
DELETE /api/v1/master/companies/acme?dropDatabase=true
Authorization: Bearer <SUPER_ADMIN_JWT>
```

#### View Master Audit Trail
```http
GET /api/v1/master/audit-logs?page=1&limit=20
Authorization: Bearer <SUPER_ADMIN_JWT>
```

---

### Tenant APIs (`/api/v1/tenant`)
> **Note**: All tenant requests must specify the tenant via `X-Tenant-Slug: <slug>` header or subdomain.

#### Tenant User Login
```http
POST /api/v1/tenant/auth/login
X-Tenant-Slug: acme
Content-Type: application/json

{
  "email": "admin@acme.com",
  "password": "CompanyAdminPass123!"
}
```

#### Company Profile & Resource Usage
```http
GET /api/v1/tenant/company/profile
X-Tenant-Slug: acme
Authorization: Bearer <TENANT_JWT>
```

#### Create User
```http
POST /api/v1/tenant/users
X-Tenant-Slug: acme
Authorization: Bearer <TENANT_ADMIN_JWT>
Content-Type: application/json

{
  "email": "sarah.connor@acme.com",
  "password": "SecurePassword123!",
  "firstName": "Sarah",
  "lastName": "Connor",
  "role": "MANAGER",
  "departmentId": "<DEPARTMENT_UUID>"
}
```

#### Create Department
```http
POST /api/v1/tenant/departments
X-Tenant-Slug: acme
Authorization: Bearer <TENANT_ADMIN_JWT>
Content-Type: application/json

{
  "name": "Research & Development",
  "code": "RND",
  "description": "Core innovation lab"
}
```

#### Create Project
```http
POST /api/v1/tenant/projects
X-Tenant-Slug: acme
Authorization: Bearer <TENANT_ADMIN_JWT>
Content-Type: application/json

{
  "name": "Skynet Neural Defense",
  "code": "SKY-01",
  "status": "ACTIVE",
  "budget": 1200000.00,
  "departmentId": "<DEPARTMENT_UUID>",
  "leadId": "<USER_UUID>"
}
```

---

## 🔄 Database Migrations Across Tenants

When you update the tenant schema (`prisma/tenant/schema.prisma`):

1. Regenerate the Prisma Client:
   ```bash
   npm run prisma:tenant:generate
   ```
2. Run the fleet migrator to update all active tenant databases:
   ```bash
   npm run migrate:tenants
   ```

---

## 🔒 Security Best Practices Implemented

1. **SQL Identifier Sanitization**: Database names and queries strictly enforce regex identifier validation `^[a-zA-Z0-9_]+$` preventing SQL injection during `CREATE DATABASE` / `DROP DATABASE`.
2. **Encrypted/Masked Credentials**: Sensitive database credentials and password hashes are stripped from all API outputs.
3. **Cross-Tenant Attack Prevention**: Every tenant JWT is bound to its `companySlug`. A valid token from Company A rejected when presented against Company B.
4. **Immediate Suspension Enforcement**: Suspending a company in Master DB immediately revokes access, evicts the tenant's connection from the connection pool, and closes open sockets.
5. **Comprehensive Audit Logs**: Every administrative action (login, company creation, update, suspension, reactivation, deletion) is permanently recorded in the master audit logs.
