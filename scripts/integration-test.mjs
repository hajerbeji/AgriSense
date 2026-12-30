const base = process.env.AGRISENSE_API || 'http://localhost:3000/api';
const request = async (path, options = {}) => fetch(`${base}${path}`, options);
const json = (value) => ({ 'content-type': 'application/json', ...value });

const unauthenticated = await request('/v1/dashboard');
if (unauthenticated.status !== 401) throw new Error(`Expected 401 for dashboard without token, got ${unauthenticated.status}`);

const login = await request('/v1/auth/login', { method: 'POST', headers: json({}), body: JSON.stringify({ email: process.env.AGRISENSE_EMAIL || 'manager@agrisense.local', password: process.env.AGRISENSE_PASSWORD || 'Demo123!' }) });
if (!login.ok) throw new Error(`Login failed: ${login.status}`);
const session = await login.json();
const auth = { authorization: `Bearer ${session.accessToken}` };

for (const path of ['/v1/dashboard', '/v1/rules', '/v1/incidents', '/v1/analytics/extended/summary', '/v1/analytics/extended/filters', '/v1/recommendations']) {
  const response = await request(path, { headers: auth });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
}

const stream = await request('/v1/dashboard/stream', { headers: { ...auth, accept: 'text/event-stream' } });
if (!stream.ok || !stream.headers.get('content-type')?.includes('text/event-stream')) throw new Error(`SSE stream unavailable: ${stream.status}`);

const operatorLogin = await request('/v1/auth/login', { method: 'POST', headers: json({}), body: JSON.stringify({ email: 'operator@agrisense.local', password: 'Demo123!' }) });
if (!operatorLogin.ok) throw new Error(`Operator login failed: ${operatorLogin.status}`);
const operator = await operatorLogin.json();
const forbiddenRuleWrite = await request('/v1/rules', { method: 'POST', headers: json({ authorization: `Bearer ${operator.accessToken}` }), body: JSON.stringify({ name: 'Unauthorized rule', metric: 'soilMoisture', operator: '<', threshold: 20, severity: 'WARNING' }) });
if (forbiddenRuleWrite.status !== 403) throw new Error(`Expected operator rule write to be forbidden, got ${forbiddenRuleWrite.status}`);

const adminLogin = await request('/v1/auth/login', { method: 'POST', headers: json({}), body: JSON.stringify({ email: 'admin@agrisense.local', password: 'Demo123!' }) });
if (!adminLogin.ok) throw new Error(`Admin login failed: ${adminLogin.status}`);
const admin = await adminLogin.json();
const tenantName = `Integration tenant ${Date.now()}`;
const orgResponse = await request('/v1/admin/organizations', { method: 'POST', headers: json({ authorization: `Bearer ${admin.accessToken}` }), body: JSON.stringify({ name: tenantName }) });
if (!orgResponse.ok) throw new Error(`Tenant setup failed: ${orgResponse.status}`);
const tenant = await orgResponse.json();
const tenantEmail = `integration-${Date.now()}@example.com`;
const userResponse = await request('/v1/admin/users', { method: 'POST', headers: json({ authorization: `Bearer ${admin.accessToken}` }), body: JSON.stringify({ name: 'Integration user', email: tenantEmail, password: 'Integration123!', role: 'MANAGER', organizationId: tenant.id }) });
if (!userResponse.ok) throw new Error(`Tenant user setup failed: ${userResponse.status}`);
const tenantLogin = await request('/v1/auth/login', { method: 'POST', headers: json({}), body: JSON.stringify({ email: tenantEmail, password: 'Integration123!' }) });
const tenantSession = await tenantLogin.json();
const tenantFarms = await request('/v1/resources/farms', { headers: { authorization: `Bearer ${tenantSession.accessToken}` } });
if (!tenantFarms.ok || (await tenantFarms.json()).some((farm) => farm.organizationId !== tenant.id)) throw new Error('Tenant isolation check failed');

console.log(JSON.stringify({ status: 'ok', checks: ['unauthenticated-401', 'manager-protected-api', 'sse-content-type', 'operator-forbidden-write', 'tenant-isolation'], base }, null, 2));
