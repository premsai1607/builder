/**
 * SQL DDL to initialize or migrate a company tenant database schema.
 * Matches the Prisma Tenant Schema: prisma/tenant/schema.prisma
 */
export const TENANT_SCHEMA_SQL = `
-- Enums
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'TenantRole') THEN
    CREATE TYPE "TenantRole" AS ENUM ('COMPANY_ADMIN', 'MANAGER', 'MEMBER', 'VIEWER');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'UserStatus') THEN
    CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'INVITED');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ProjectStatus') THEN
    CREATE TYPE "ProjectStatus" AS ENUM ('PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED');
  END IF;
END $$;

-- Departments Table
CREATE TABLE IF NOT EXISTS "departments" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "code" TEXT,
  "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- Users Table
CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "role" "TenantRole" NOT NULL DEFAULT 'MEMBER',
  "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE',
  "phoneNumber" TEXT,
  "avatarUrl" TEXT,
  "lastLoginAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "departmentId" TEXT,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- Customers Table (Matches Add Customer Modal)
CREATE TABLE IF NOT EXISTS "customers" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "referredBy" TEXT NOT NULL,
  "referredPhone" TEXT NOT NULL,
  "additionalNotes" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- Employees Table (Matches Add Employee Modal - Staff Reg)
CREATE TABLE IF NOT EXISTS "employees" (
  "id" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "designation" TEXT,
  "department" TEXT,
  "joiningDate" TEXT NOT NULL,
  "experience" TEXT,
  "salary" TEXT,
  "address" TEXT,
  "emergencyContact" TEXT,
  "qualifications" TEXT,
  "bankName" TEXT,
  "accountNumber" TEXT,
  "ifscCode" TEXT,
  "branchName" TEXT,
  "panNumber" TEXT,
  "aadharNumber" TEXT,
  "status" TEXT NOT NULL DEFAULT 'Active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- Projects Table (Matches Add Project Modal)
CREATE TABLE IF NOT EXISTS "projects" (
  "id" TEXT NOT NULL,
  "projectType" TEXT NOT NULL DEFAULT 'Client Project',
  "name" TEXT NOT NULL,
  "code" TEXT,
  "description" TEXT,
  "about" TEXT,
  "status" TEXT NOT NULL DEFAULT 'Planning',
  "budget" DECIMAL(12,2),
  "pricePerSqFt" DECIMAL(12,2),
  "startDate" TIMESTAMP(3),
  "endDate" TIMESTAMP(3),
  "address" TEXT,
  "amenities" TEXT,
  "customerId" TEXT,
  "departmentId" TEXT,
  "leadId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- Evolve existing projects table with any new columns if it already exists
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'projectType') THEN
    ALTER TABLE "projects" ADD COLUMN "projectType" TEXT NOT NULL DEFAULT 'Client Project';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'about') THEN
    ALTER TABLE "projects" ADD COLUMN "about" TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'pricePerSqFt') THEN
    ALTER TABLE "projects" ADD COLUMN "pricePerSqFt" DECIMAL(12,2);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'address') THEN
    ALTER TABLE "projects" ADD COLUMN "address" TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'amenities') THEN
    ALTER TABLE "projects" ADD COLUMN "amenities" TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'projects' AND column_name = 'customerId') THEN
    ALTER TABLE "projects" ADD COLUMN "customerId" TEXT;
  END IF;
  -- Ensure projects.status is TEXT rather than enum
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'status' AND data_type = 'USER-DEFINED'
  ) THEN
    ALTER TABLE "projects" ALTER COLUMN "status" DROP DEFAULT;
    ALTER TABLE "projects" ALTER COLUMN "status" TYPE TEXT USING "status"::TEXT;
    ALTER TABLE "projects" ALTER COLUMN "status" SET DEFAULT 'Planning';
  END IF;
END $$;

-- Tenant Audit Logs Table
CREATE TABLE IF NOT EXISTS "tenant_audit_logs" (
  "id" TEXT NOT NULL,
  "userId" TEXT,
  "action" TEXT NOT NULL,
  "resource" TEXT NOT NULL,
  "recordId" TEXT,
  "metadata" JSONB,
  "ipAddress" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tenant_audit_logs_pkey" PRIMARY KEY ("id")
);

-- Project Assignments Table (Matches Add Assignment Modal)
CREATE TABLE IF NOT EXISTS "project_assignments" (
  "id" TEXT NOT NULL,
  "employeeId" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "effectiveDate" TIMESTAMP(3),
  "status" TEXT NOT NULL DEFAULT 'Active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "project_assignments_pkey" PRIMARY KEY ("id")
);

-- Suppliers Table (Matches Add Supplier Modal)
CREATE TABLE IF NOT EXISTS "suppliers" (
  "id" TEXT NOT NULL,
  "supplierFirmName" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "mobileNumber" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "gstNumber" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'Active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

-- Contractors Table (Matches Add Contractor Modal)
CREATE TABLE IF NOT EXISTS "contractors" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "panNumber" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "description" TEXT,
  "status" TEXT NOT NULL DEFAULT 'Active',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "contractors_pkey" PRIMARY KEY ("id")
);

-- Items Table (Matches Add Item Modal)
CREATE TABLE IF NOT EXISTS "items" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "stockUnit" TEXT NOT NULL DEFAULT 'Unit',
  "reorderLevel" INTEGER NOT NULL DEFAULT 0,
  "description" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

-- Indices & Constraints
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users"("email");
CREATE INDEX IF NOT EXISTS "users_role_idx" ON "users"("role");

CREATE UNIQUE INDEX IF NOT EXISTS "employees_employeeId_key" ON "employees"("employeeId");
CREATE UNIQUE INDEX IF NOT EXISTS "employees_email_key" ON "employees"("email");
CREATE INDEX IF NOT EXISTS "employees_email_idx" ON "employees"("email");

CREATE INDEX IF NOT EXISTS "customers_email_idx" ON "customers"("email");
CREATE INDEX IF NOT EXISTS "customers_phone_idx" ON "customers"("phone");

CREATE UNIQUE INDEX IF NOT EXISTS "departments_name_key" ON "departments"("name");
CREATE UNIQUE INDEX IF NOT EXISTS "departments_code_key" ON "departments"("code");

CREATE INDEX IF NOT EXISTS "projects_status_idx" ON "projects"("status");
CREATE INDEX IF NOT EXISTS "tenant_audit_logs_action_idx" ON "tenant_audit_logs"("action");
CREATE INDEX IF NOT EXISTS "tenant_audit_logs_createdAt_idx" ON "tenant_audit_logs"("createdAt");

CREATE INDEX IF NOT EXISTS "project_assignments_employeeId_idx" ON "project_assignments"("employeeId");
CREATE INDEX IF NOT EXISTS "project_assignments_projectId_idx" ON "project_assignments"("projectId");

CREATE INDEX IF NOT EXISTS "suppliers_email_idx" ON "suppliers"("email");
CREATE INDEX IF NOT EXISTS "suppliers_mobileNumber_idx" ON "suppliers"("mobileNumber");

CREATE INDEX IF NOT EXISTS "contractors_email_idx" ON "contractors"("email");
CREATE INDEX IF NOT EXISTS "contractors_phone_idx" ON "contractors"("phone");

-- Foreign Keys (wrapped in DO blocks for idempotency)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_departmentId_fkey') THEN
    ALTER TABLE "users" ADD CONSTRAINT "users_departmentId_fkey" 
      FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_customerId_fkey') THEN
    ALTER TABLE "projects" ADD CONSTRAINT "projects_customerId_fkey" 
      FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_departmentId_fkey') THEN
    ALTER TABLE "projects" ADD CONSTRAINT "projects_departmentId_fkey" 
      FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'projects_leadId_fkey') THEN
    ALTER TABLE "projects" ADD CONSTRAINT "projects_leadId_fkey" 
      FOREIGN KEY ("leadId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'tenant_audit_logs_userId_fkey') THEN
    ALTER TABLE "tenant_audit_logs" ADD CONSTRAINT "tenant_audit_logs_userId_fkey" 
      FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'project_assignments_employeeId_fkey') THEN
    ALTER TABLE "project_assignments" ADD CONSTRAINT "project_assignments_employeeId_fkey" 
      FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'project_assignments_projectId_fkey') THEN
    ALTER TABLE "project_assignments" ADD CONSTRAINT "project_assignments_projectId_fkey" 
      FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
`;
