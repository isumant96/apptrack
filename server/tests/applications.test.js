const { app, request, registerUser } = require('./helpers');

const DAY_MS = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY_MS).toISOString();

let token;
let userId;
const auth = (t = token) => ({ Authorization: `Bearer ${t}` });
const createApplication = (data = {}, t = token) =>
  request(app).post('/api/applications').set(auth(t)).send({ company: 'Acme', role: 'SDE Intern', ...data });

beforeEach(async () => {
  const result = await registerUser();
  token = result.token;
  userId = result.user._id;
});

describe('Applications API', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(401);
  });

  describe('POST /api/applications', () => {
    it('creates an application with defaults and initial history', async () => {
      const res = await createApplication();

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({ company: 'Acme', role: 'SDE Intern', status: 'applied', user: userId });
      expect(res.body.data.statusHistory).toHaveLength(1);
      expect(res.body.data.statusHistory[0].status).toBe('applied');
    });

    it('ignores protected fields sent by the client', async () => {
      const res = await createApplication({ user: '507f1f77bcf86cd799439011', statusHistory: [] });

      expect(res.status).toBe(201);
      expect(res.body.data.user).toBe(userId);
      expect(res.body.data.statusHistory).toHaveLength(1);
    });

    it('returns 400 when required fields are missing', async () => {
      const res = await request(app).post('/api/applications').set(auth()).send({});

      expect(res.status).toBe(400);
      const fields = res.body.error.details.map((d) => d.field);
      expect(fields).toEqual(expect.arrayContaining(['company', 'role']));
    });

    it('rejects a future appliedDate, invalid status and invalid URL', async () => {
      const res = await createApplication({ appliedDate: daysFromNow(3), status: 'hired', jobUrl: 'not a url' });

      expect(res.status).toBe(400);
      const fields = res.body.error.details.map((d) => d.field);
      expect(fields).toEqual(expect.arrayContaining(['appliedDate', 'status', 'jobUrl']));
    });
  });

  describe('GET /api/applications', () => {
    it("returns only the current user's applications", async () => {
      await createApplication({ company: 'Mine 1' });
      await createApplication({ company: 'Mine 2' });
      const other = await registerUser({ email: 'other@example.com' });
      await createApplication({ company: 'Not mine' }, other.token);

      const res = await request(app).get('/api/applications').set(auth());

      expect(res.status).toBe(200);
      expect(res.body.meta.total).toBe(2);
      expect(res.body.data.map((a) => a.company)).not.toContain('Not mine');
    });

    it('filters by status and searches company/role case-insensitively', async () => {
      await createApplication({ company: 'Google', status: 'interview' });
      await createApplication({ company: 'Goodwill', role: 'Analyst' });
      await createApplication({ company: 'Meta', role: 'Frontend Intern' });

      const byStatus = await request(app).get('/api/applications?status=interview').set(auth());
      expect(byStatus.body.data.map((a) => a.company)).toEqual(['Google']);

      const bySearch = await request(app).get('/api/applications?search=goo').set(auth());
      expect(bySearch.body.meta.total).toBe(2);

      const byRole = await request(app).get('/api/applications?search=frontend').set(auth());
      expect(byRole.body.data.map((a) => a.company)).toEqual(['Meta']);
    });

    it('paginates results', async () => {
      for (let i = 0; i < 12; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        await createApplication({ company: `Company ${i}` });
      }

      const res = await request(app).get('/api/applications?page=3&limit=5').set(auth());

      expect(res.body.data).toHaveLength(2);
      expect(res.body.meta).toMatchObject({ page: 3, limit: 5, total: 12, totalPages: 3 });
    });

    it('returns 400 for invalid query params', async () => {
      const res = await request(app).get('/api/applications?status=unknown&limit=500').set(auth());
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/applications/:id', () => {
    it('returns 400 for a malformed id', async () => {
      const res = await request(app).get('/api/applications/123').set(auth());
      expect(res.status).toBe(400);
    });

    it("returns 404 for another user's application", async () => {
      const other = await registerUser({ email: 'other@example.com' });
      const created = await createApplication({}, other.token);

      const res = await request(app).get(`/api/applications/${created.body.data._id}`).set(auth());
      expect(res.status).toBe(404);
    });

    it('returns the application for its owner', async () => {
      const created = await createApplication();
      const res = await request(app).get(`/api/applications/${created.body.data._id}`).set(auth());

      expect(res.status).toBe(200);
      expect(res.body.data._id).toBe(created.body.data._id);
    });
  });

  describe('PATCH /api/applications/:id', () => {
    it('appends to status history only when the status changes', async () => {
      const created = await createApplication();
      const url = `/api/applications/${created.body.data._id}`;

      const changed = await request(app).patch(url).set(auth()).send({ status: 'interview' });
      expect(changed.status).toBe(200);
      expect(changed.body.data.statusHistory.map((h) => h.status)).toEqual(['applied', 'interview']);

      const same = await request(app).patch(url).set(auth()).send({ status: 'interview', notes: 'Round 2' });
      expect(same.body.data.statusHistory).toHaveLength(2);
      expect(same.body.data.notes).toBe('Round 2');
    });

    it('returns 400 for an empty update', async () => {
      const created = await createApplication();
      const res = await request(app).patch(`/api/applications/${created.body.data._id}`).set(auth()).send({});
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /api/applications/:id', () => {
    it('deletes the application', async () => {
      const created = await createApplication();
      const url = `/api/applications/${created.body.data._id}`;

      expect((await request(app).delete(url).set(auth())).status).toBe(200);
      expect((await request(app).get(url).set(auth())).status).toBe(404);
      expect((await request(app).delete(url).set(auth())).status).toBe(404);
    });
  });

  describe('GET /api/applications/stats', () => {
    it('counts applications by status and computes the response rate', async () => {
      await createApplication({ status: 'applied' });
      await createApplication({ status: 'interview' });
      await createApplication({ status: 'rejected' });
      await createApplication({ status: 'withdrawn' });

      const res = await request(app).get('/api/applications/stats').set(auth());

      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(4);
      expect(res.body.data.byStatus).toMatchObject({ applied: 1, interview: 1, rejected: 1, withdrawn: 1, offer: 0 });
      expect(res.body.data.responseRate).toBe(67); // 2 responses out of 3 non-withdrawn
    });
  });

  describe('GET /api/applications/follow-ups', () => {
    it('splits open follow-ups into overdue and upcoming within 7 days', async () => {
      await createApplication({ company: 'Overdue', followUpDate: daysFromNow(-2) });
      await createApplication({ company: 'Soon', followUpDate: daysFromNow(3) });
      await createApplication({ company: 'Later', followUpDate: daysFromNow(20) });
      await createApplication({ company: 'Closed', status: 'rejected', followUpDate: daysFromNow(-1) });
      await createApplication({ company: 'None' });

      const res = await request(app).get('/api/applications/follow-ups').set(auth());

      expect(res.status).toBe(200);
      expect(res.body.data.overdue.map((a) => a.company)).toEqual(['Overdue']);
      expect(res.body.data.upcoming.map((a) => a.company)).toEqual(['Soon']);
    });
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
