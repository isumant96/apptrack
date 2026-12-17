const request = require('supertest');
const app = require('../src/app');

const defaultUser = { name: 'Test User', email: 'test@example.com', password: 'Passw0rd123' };

async function registerUser(overrides = {}) {
  const payload = { ...defaultUser, ...overrides };
  const res = await request(app).post('/api/auth/register').send(payload);
  if (res.status !== 201) throw new Error(`registerUser failed: ${JSON.stringify(res.body)}`);
  return { token: res.body.data.token, user: res.body.data.user, payload };
}

module.exports = { app, request, defaultUser, registerUser };
