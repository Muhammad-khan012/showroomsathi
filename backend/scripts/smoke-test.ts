import http from 'http';

const API_BASE = 'http://localhost:3000/api/v1';

async function test() {
  console.log('--- Starting Smoke Tests ---');

  // 1. Health Check
  const health = await fetch('http://localhost:3000/health');
  console.log('Health:', await health.json());

  // 2. Register
  const reg = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'test@example.com',
      password: 'Showroom@2026!',
      name: 'Test User'
    })
  });
  console.log('Register status:', reg.status);

  // 3. Login
  const login = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@example.com', password: 'Showroom@2026!' })
  });
  const loginData = await login.json();
  console.log('Login status:', login.status);
  const token = loginData.accessToken;

  // 4. Me
  const me = await fetch(`${API_BASE}/auth/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  console.log('Me status:', me.status);

  // 5. Create Showroom
  const sh = await fetch(`${API_BASE}/showrooms`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ name: 'My Showroom' })
  });
  console.log('Create showroom status:', sh.status);

  console.log('--- Smoke Tests Complete ---');
}

test();
