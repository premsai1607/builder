import { createApp } from '../app.js';
import { masterPrisma, disconnectMaster } from '../database/masterClient.js';
import { tenantPool } from '../database/tenantManager.js';
import { seedMasterAdmin } from './seedMaster.js';
import { env } from '../config/env.js';

let serverInstance = null;
const TEST_PORT = 5099;
const BASE_URL = `http://localhost:${TEST_PORT}`;

function assert(condition, message) {
  if (!condition) {
    console.error(`\x1b[31m Assertion Failed: ${message}\x1b[0m`);
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`\x1b[32m✔ PASS: ${message}\x1b[0m`);
}

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

async function runEndToEndTests() {
  console.log('\n======================================================');
  console.log('   STARTING MULTI-TENANT E2E INTEGRATION TEST SUITE');
  console.log('======================================================\n');

  // 1. Boot test server
  await seedMasterAdmin();
  const app = createApp();
  await new Promise((resolve) => {
    serverInstance = app.listen(TEST_PORT, resolve);
  });
  console.log(`[TestServer] Test HTTP server listening on ${BASE_URL}\n`);

  const uniqueSuffix = Date.now().toString().slice(-5);
  const company1Slug = `test-alpha-${uniqueSuffix}`;
  const company2Slug = `test-beta-${uniqueSuffix}`;

  let superAdminToken = null;
  let company1AdminToken = null;
  let company2AdminToken = null;

  try {
    // -----------------------------------------------------------
    // TEST 1: Health Checks
    // -----------------------------------------------------------
    console.log('--- TEST 1: System & Master DB Health ---');
    const healthRes = await request('/health');
    assert(healthRes.status === 200 && healthRes.data.status === 'OK', 'System health endpoint returns 200 OK');

    const masterHealthRes = await request('/health/master');
    assert(
      masterHealthRes.status === 200 && masterHealthRes.data.status === 'UP',
      'Master DB health endpoint returns 200 UP'
    );

    // -----------------------------------------------------------
    // TEST 2: Super Admin Login
    // -----------------------------------------------------------
    console.log('\n--- TEST 2: Super Admin Authentication ---');
    const loginRes = await request('/api/v1/master/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: env.INITIAL_SUPER_ADMIN_EMAIL,
        password: env.INITIAL_SUPER_ADMIN_PASSWORD
      })
    });

    assert(loginRes.status === 200, 'Super Admin login returns 200');
    assert(loginRes.data.data.token, 'Super Admin JWT token received');
    superAdminToken = loginRes.data.data.token;

    // Verify Master Profile
    const meRes = await request('/api/v1/master/auth/me', {
      headers: { Authorization: `Bearer ${superAdminToken}` }
    });
    assert(meRes.status === 200 && meRes.data.data.admin.role === 'SUPER_ADMIN', 'Master profile fetched successfully');

    // -----------------------------------------------------------
    // TEST 3: Create Company 1 (Auto DB Creation & Schema Setup)
    // -----------------------------------------------------------
    console.log(`\n--- TEST 3: Provision Company 1 (${company1Slug}) ---`);
    const createC1Res = await request('/api/v1/master/companies', {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: JSON.stringify({
        name: 'Alpha Corporation',
        slug: company1Slug,
        description: 'First test company',
        adminEmail: `admin@${company1Slug}.com`,
        adminPassword: 'Password123!',
        adminFirstName: 'Alpha',
        adminLastName: 'Admin',
        plan: 'PROFESSIONAL',
        maxUsers: 100
      })
    });

    assert(createC1Res.status === 201, `Company 1 created with status 201 Created`);
    assert(createC1Res.data.data.company.status === 'ACTIVE', 'Company 1 status is ACTIVE');
    assert(
      createC1Res.data.data.company.dbName === `tenant_${company1Slug.replace(/-/g, '_')}`,
      'Company 1 dedicated database name matches convention'
    );

    // -----------------------------------------------------------
    // TEST 4: Login to Company 1 as Tenant Admin
    // -----------------------------------------------------------
    console.log('\n--- TEST 4: Company 1 Tenant Authentication ---');
    const c1LoginRes = await request('/api/v1/tenant/auth/login', {
      method: 'POST',
      headers: { 'X-Tenant-Slug': company1Slug },
      body: JSON.stringify({
        email: `admin@${company1Slug}.com`,
        password: 'Password123!'
      })
    });

    assert(c1LoginRes.status === 200, 'Company 1 Admin login returns 200');
    assert(c1LoginRes.data.data.token, 'Company 1 Tenant JWT token received');
    company1AdminToken = c1LoginRes.data.data.token;

    // -----------------------------------------------------------
    // TEST 5: Business Operations in Company 1 (Dept, User, Project)
    // -----------------------------------------------------------
    console.log('\n--- TEST 5: Business Operations in Company 1 ---');
    // Create Department
    const deptRes = await request('/api/v1/tenant/departments', {
      method: 'POST',
      headers: {
        'X-Tenant-Slug': company1Slug,
        Authorization: `Bearer ${company1AdminToken}`
      },
      body: JSON.stringify({
        name: 'Engineering',
        code: 'ENG',
        description: 'Product Development Team'
      })
    });
    assert(deptRes.status === 201, 'Department created in Company 1');
    const departmentId = deptRes.data.data.department.id;

    // Create Second User in Company 1
    const userRes = await request('/api/v1/tenant/users', {
      method: 'POST',
      headers: {
        'X-Tenant-Slug': company1Slug,
        Authorization: `Bearer ${company1AdminToken}`
      },
      body: JSON.stringify({
        email: `lead.engineer@${company1Slug}.com`,
        password: 'Password123!',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'MANAGER',
        departmentId
      })
    });
    assert(userRes.status === 201, 'User created in Company 1');
    const leadUserId = userRes.data.data.user.id;

    // Create Project in Company 1
    const projRes = await request('/api/v1/tenant/projects', {
      method: 'POST',
      headers: {
        'X-Tenant-Slug': company1Slug,
        Authorization: `Bearer ${company1AdminToken}`
      },
      body: JSON.stringify({
        name: 'Apollo Rocket',
        code: 'APOLLO-1',
        description: 'Next-gen rocket development',
        budget: 750000.0,
        departmentId,
        leadId: leadUserId,
        status: 'ACTIVE'
      })
    });
    assert(projRes.status === 201, 'Project created in Company 1');

    // -----------------------------------------------------------
    // TEST 6: Provision Company 2 (Separate Database)
    // -----------------------------------------------------------
    console.log(`\n--- TEST 6: Provision Company 2 (${company2Slug}) ---`);
    const createC2Res = await request('/api/v1/master/companies', {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: JSON.stringify({
        name: 'Beta Global',
        slug: company2Slug,
        adminEmail: `admin@${company2Slug}.com`,
        adminPassword: 'Password123!',
        adminFirstName: 'Beta',
        adminLastName: 'Admin',
        plan: 'STARTER'
      })
    });
    assert(createC2Res.status === 201, 'Company 2 provisioned successfully');

    // Login as Company 2
    const c2LoginRes = await request('/api/v1/tenant/auth/login', {
      method: 'POST',
      headers: { 'X-Tenant-Slug': company2Slug },
      body: JSON.stringify({
        email: `admin@${company2Slug}.com`,
        password: 'Password123!'
      })
    });
    assert(c2LoginRes.status === 200, 'Company 2 Admin login returns 200');
    company2AdminToken = c2LoginRes.data.data.token;

    // -----------------------------------------------------------
    // TEST 7: Strict Data Isolation Verification
    // -----------------------------------------------------------
    console.log('\n--- TEST 7: Strict Physical Data Isolation ---');
    const c2ProjectsRes = await request('/api/v1/tenant/projects', {
      headers: {
        'X-Tenant-Slug': company2Slug,
        Authorization: `Bearer ${company2AdminToken}`
      }
    });

    assert(c2ProjectsRes.status === 200, 'Company 2 projects fetched');
    assert(
      c2ProjectsRes.data.data.projects.length === 0,
      'Company 2 has 0 projects (Company 1 "Apollo Rocket" is NOT visible to Company 2) [Physical Isolation Verified]'
    );

    const c2UsersRes = await request('/api/v1/tenant/users', {
      headers: {
        'X-Tenant-Slug': company2Slug,
        Authorization: `Bearer ${company2AdminToken}`
      }
    });
    assert(
      c2UsersRes.data.data.items.length === 1 && c2UsersRes.data.data.items[0].email === `admin@${company2Slug}.com`,
      'Company 2 only sees its own administrator (Company 1 users are isolated)'
    );

    // -----------------------------------------------------------
    // TEST 8: Cross-Tenant Token Security (Replay Attack Prevention)
    // -----------------------------------------------------------
    console.log('\n--- TEST 8: Cross-Tenant Security Prevention ---');
    // Try using Company 1's token on Company 2's tenant slug
    const crossTenantRes = await request('/api/v1/tenant/users', {
      headers: {
        'X-Tenant-Slug': company2Slug,
        Authorization: `Bearer ${company1AdminToken}`
      }
    });
    assert(
      crossTenantRes.status === 403,
      'Cross-tenant token replay returns 403 Forbidden (cross-tenant access prohibited)'
    );

    // -----------------------------------------------------------
    // TEST 9: Company Suspension Lifecycle
    // -----------------------------------------------------------
    console.log('\n--- TEST 9: Company Suspension Lifecycle ---');
    const suspendRes = await request(`/api/v1/master/companies/${company1Slug}/suspend`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` },
      body: JSON.stringify({ reason: 'Billing overdue' })
    });
    assert(suspendRes.status === 200 && suspendRes.data.data.company.status === 'SUSPENDED', 'Company 1 suspended');

    // Attempt to access Company 1 while suspended
    const suspendedAccessRes = await request('/api/v1/tenant/projects', {
      headers: {
        'X-Tenant-Slug': company1Slug,
        Authorization: `Bearer ${company1AdminToken}`
      }
    });
    assert(
      suspendedAccessRes.status === 403,
      'Suspended company immediately returns 403 Forbidden with reason'
    );

    // -----------------------------------------------------------
    // TEST 10: Company Reactivation
    // -----------------------------------------------------------
    console.log('\n--- TEST 10: Company Reactivation ---');
    const activateRes = await request(`/api/v1/master/companies/${company1Slug}/activate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${superAdminToken}` }
    });
    assert(activateRes.status === 200 && activateRes.data.data.company.status === 'ACTIVE', 'Company 1 reactivated');

    const reactivatedAccessRes = await request('/api/v1/tenant/projects', {
      headers: {
        'X-Tenant-Slug': company1Slug,
        Authorization: `Bearer ${company1AdminToken}`
      }
    });
    assert(
      reactivatedAccessRes.status === 200 && reactivatedAccessRes.data.data.projects.length === 1,
      'Reactivated company can access database normally with existing data intact'
    );

    // -----------------------------------------------------------
    // TEST 11: Audit Logs Verification
    // -----------------------------------------------------------
    console.log('\n--- TEST 11: Centralized Audit Trail ---');
    const auditRes = await request('/api/v1/master/audit-logs', {
      headers: { Authorization: `Bearer ${superAdminToken}` }
    });
    assert(auditRes.status === 200, 'Master audit logs fetched');
    assert(auditRes.data.data.items.length >= 4, 'Audit logs contain recorded company lifecycle events');

    // -----------------------------------------------------------
    // TEST 12: Cleanup Test Databases
    // -----------------------------------------------------------
    console.log('\n--- TEST 12: Deletion & Database Cleanup ---');
    const del1 = await request(`/api/v1/master/companies/${company1Slug}?dropDatabase=true`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superAdminToken}` }
    });
    assert(del1.status === 200, `Company 1 deleted and physical database dropped`);

    const del2 = await request(`/api/v1/master/companies/${company2Slug}?dropDatabase=true`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${superAdminToken}` }
    });
    assert(del2.status === 200, `Company 2 deleted and physical database dropped`);

    console.log('\n======================================================');
    console.log('   ALL 12 INTEGRATION TESTS PASSED SUCCESSFULLY! ✔');
    console.log('======================================================\n');
  } finally {
    if (serverInstance) {
      await new Promise((resolve) => serverInstance.close(resolve));
    }
    await tenantPool.disconnectAll();
    await disconnectMaster();
  }
}

runEndToEndTests()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error('\n\x1b[31m Integration Test Suite Failed:\x1b[0m', err);
    process.exit(1);
  });
