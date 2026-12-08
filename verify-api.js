/**
 * Quick API smoke test for SwiftParcel Backend (ITUE301 Set A)
 * Usage:
 *   1. Start backend in one terminal: cd backend && node server.js
 *   2. Run in another terminal: node verify-api.js
 */

const assert = require('assert');

const BASE_URL = process.env.API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { res, data };
}

async function main() {
  console.log(`Checking SwiftParcel API at ${BASE_URL}...\n`);

  // 1. Health check
  const health = await request('/api/v1/health');
  assert.strictEqual(health.res.status, 200, 'Expected GET /api/v1/health -> 200');
  console.log('[OK] GET /api/v1/health -> 200');

  // 2. Login as seeded customer & agent
  const custLogin = await request('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'customer@swiftparcel.test',
      password: 'Pass@123',
    }),
  });
  assert.strictEqual(custLogin.res.status, 200, 'Customer login failed (did you run seed.js?)');
  const customerToken = custLogin.data.token;
  console.log('[OK] POST /api/v1/auth/login (customer) -> 200');

  const agentLogin = await request('/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'agent@swiftparcel.test',
      password: 'Pass@123',
    }),
  });
  assert.strictEqual(agentLogin.res.status, 200, 'Agent login failed');
  const agentToken = agentLogin.data.token;
  console.log('[OK] POST /api/v1/auth/login (agent) -> 200');

  // 3. Ensure clean cache state by reading hubs once and toggling twice if needed
  let hubsFirst = await request('/api/v1/hubs');
  assert.strictEqual(hubsFirst.res.status, 200);
  const sampleHub = hubsFirst.data.hubs.find((h) => h.isOperational);
  assert(sampleHub, 'No operational hub found in DB (run backend/seed.js)');

  if (hubsFirst.res.headers.get('x-cache') === 'HIT') {
    // Invalidate cache cleanly without changing hub state (toggle twice)
    await request(`/api/v1/hubs/${sampleHub._id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${agentToken}` },
    });
    await request(`/api/v1/hubs/${sampleHub._id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${agentToken}` },
    });
    hubsFirst = await request('/api/v1/hubs');
  }

  const cache1 = hubsFirst.res.headers.get('x-cache');
  assert.strictEqual(cache1, 'MISS', `Expected first GET /api/v1/hubs X-Cache: MISS, got ${cache1}`);

  const hubsSecond = await request('/api/v1/hubs');
  const cache2 = hubsSecond.res.headers.get('x-cache');
  assert.strictEqual(hubsSecond.res.status, 200);
  assert.strictEqual(cache2, 'HIT', `Expected second GET /api/v1/hubs X-Cache: HIT, got ${cache2}`);
  console.log('[OK] GET /api/v1/hubs -> X-Cache: MISS then X-Cache: HIT');

  // 4. POST /api/v1/parcels -> 201
  const created = await request('/api/v1/parcels', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({
      originHubId: sampleHub._id,
      destinationCity: 'Ahmedabad',
      weightKg: 2.5,
      serviceType: 'express',
    }),
  });
  assert.strictEqual(created.res.status, 201, `Expected 201, got ${created.res.status}`);
  console.log(
    `[OK] POST /api/v1/parcels -> 201 (trackingId=${created.data.parcel.trackingId}, charge=₹${created.data.parcel.charge})`
  );

  // 5. Validation 400 check
  const invalidParcel = await request('/api/v1/parcels', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({
      originHubId: sampleHub._id,
      destinationCity: 'Surat',
      weightKg: 45,
      serviceType: 'standard',
    }),
  });
  assert.strictEqual(invalidParcel.res.status, 400, 'Expected 400 for weightKg > 30');
  console.log(`[OK] POST /api/v1/parcels (invalid weight) -> 400 (${invalidParcel.data.message})`);

  // 6. Conflict 409 check (duplicate email)
  const duplicateUser = await request('/api/v1/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Duplicate Test',
      email: 'customer@swiftparcel.test',
      password: 'Password123',
    }),
  });
  assert.strictEqual(duplicateUser.res.status, 409, 'Expected 409 for duplicate email');
  console.log(`[OK] POST /api/v1/auth/register (duplicate email) -> 409 (${duplicateUser.data.message})`);

  console.log('\nAll smoke checks passed! Backend is ready for screenshots.');
}

main().catch((err) => {
  console.error('\n[FAIL]', err.message);
  console.error('Make sure MongoDB is running, backend/seed.js was executed, and backend/server.js is running on port 5000.');
  process.exit(1);
});
