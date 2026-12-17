const { app, request, defaultUser, registerUser } = require('./helpers');

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('creates a user and returns a token without the password', async () => {
      const res = await request(app).post('/api/auth/register').send(defaultUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.email).toBe(defaultUser.email);
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('rejects a duplicate email with 409 (case-insensitive)', async () => {
      await registerUser();
      const res = await request(app)
        .post('/api/auth/register')
        .send({ ...defaultUser, email: 'TEST@Example.com' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('returns 400 with field-level details for invalid input', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'A', email: 'not-an-email', password: 'short' });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      const fields = res.body.error.details.map((d) => d.field);
      expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
    });

    it('returns 400 for malformed JSON', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send('{"name": ');

      expect(res.status).toBe(400);
      expect(res.body.error.message).toMatch(/malformed json/i);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(() => registerUser());

    it('logs in with correct credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: defaultUser.email, password: defaultUser.password });

      expect(res.status).toBe(200);
      expect(res.body.data.token).toEqual(expect.any(String));
      expect(res.body.data.user.password).toBeUndefined();
    });

    it('returns 401 for a wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: defaultUser.email, password: 'WrongPass1' });

      expect(res.status).toBe(401);
      expect(res.body.error.message).toBe('Invalid email or password');
    });

    it('returns the same 401 message for an unknown email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'Whatever1' });

      expect(res.status).toBe(401);
      expect(res.body.error.message).toBe('Invalid email or password');
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns 401 without a token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('returns 401 for an invalid token', async () => {
      const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not.a.token');
      expect(res.status).toBe(401);
      expect(res.body.error.message).toBe('Invalid token');
    });

    it('returns the current user for a valid token', async () => {
      const { token } = await registerUser();
      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.user.email).toBe(defaultUser.email);
    });
  });
});
