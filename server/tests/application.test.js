const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Application = require('../models/Application');

let tokenA;
let tokenB;

const userA = { name: 'User A', email: 'usera@example.com', password: 'password123' };
const userB = { name: 'User B', email: 'userb@example.com', password: 'password123' };

const sampleApp = {
  company: 'Acme Corp',
  role: 'Software Engineer',
  status: 'Applied',
  location: 'Remote',
};

const maxLengthJobLink = `https://x.co/${'a'.repeat(2048 - 'https://x.co/'.length)}`;

beforeAll(async () => {
  await mongoose.disconnect();
  await mongoose.connect(process.env.TEST_MONGODB_URI, { serverSelectionTimeoutMS: 15000 });

  await User.deleteMany({});
  await Application.deleteMany({});

  const resA = await request(app).post('/api/auth/register').send(userA);
  tokenA = resA.body.data.token;

  const resB = await request(app).post('/api/auth/register').send(userB);
  tokenB = resB.body.data.token;
});

afterAll(async () => {
  await User.deleteMany({});
  await Application.deleteMany({});
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

// ── Create ──────────────────────────────────────────────────
describe('POST /api/applications', () => {
  it('creates an application and returns it', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);

    expect(res.statusCode).toBe(201);
    expect(res.body.data.company).toBe('Acme Corp');
    expect(res.body.data.statusHistory).toHaveLength(1);
    expect(res.body.data.statusHistory[0].status).toBe('Applied');
  });

  it('ignores user and statusHistory supplied in the request body', async () => {
    const forgedUserId = new mongoose.Types.ObjectId().toString();
    const owner = await User.findOne({ email: userA.email });
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        ...sampleApp,
        user: forgedUserId,
        statusHistory: [{ status: 'Offer', changedAt: '2025-01-01T00:00:00.000Z' }],
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.user).toBe(owner._id.toString());
    expect(res.body.data.user).not.toBe(forgedUserId);
    expect(res.body.data.statusHistory).toHaveLength(1);
    expect(res.body.data.statusHistory[0].status).toBe(sampleApp.status);

    const persisted = await Application.findById(res.body.data._id);
    expect(persisted.user.toString()).toBe(owner._id.toString());
    expect(persisted.statusHistory.map(({ status }) => status)).toEqual([sampleApp.status]);
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ role: 'Engineer' });
    expect(res.statusCode).toBe(400);
  });

  it.each([
    ['malformed applied date', { appliedDate: 'not-a-date' }],
    ['impossible applied date', { appliedDate: '2025-02-30' }],
    ['malformed deadline', { deadline: 'not-a-date' }],
    ['impossible deadline', { deadline: '2025-02-30' }],
    ['non-HTTP job link', { jobLink: 'javascript:alert(1)' }],
  ])('rejects %s', async (_label, invalidFields) => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, ...invalidFields });

    expect(res.statusCode).toBe(400);
  });

  it('accepts text fields at their maximum lengths and HTTP or HTTPS links', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        company: 'c'.repeat(120),
        role: 'r'.repeat(120),
        location: 'l'.repeat(120),
        jobLink: maxLengthJobLink,
        notes: 'n'.repeat(5000),
        status: 'Applied',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.company).toHaveLength(120);
    expect(res.body.data.role).toHaveLength(120);
    expect(res.body.data.location).toHaveLength(120);
    expect(res.body.data.jobLink).toHaveLength(2048);
    expect(res.body.data.notes).toHaveLength(5000);

    for (const jobLink of ['http://example.com/job', 'https://example.com/job']) {
      const linkRes = await request(app)
        .post('/api/applications')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ ...sampleApp, jobLink });
      expect(linkRes.statusCode).toBe(201);
    }
  });

  it.each([
    ['company', { company: 'c'.repeat(121) }],
    ['role', { role: 'r'.repeat(121) }],
    ['location', { location: 'l'.repeat(121) }],
    ['job link', { jobLink: `${maxLengthJobLink}a` }],
    ['notes', { notes: 'n'.repeat(5001) }],
  ])('rejects a %s longer than its maximum', async (_label, invalidFields) => {
    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, ...invalidFields });

    expect(res.statusCode).toBe(400);
  });
});

// ── List ────────────────────────────────────────────────────
describe('GET /api/applications', () => {
  it("returns only the authenticated user's applications", async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ ...sampleApp, company: 'Beta Inc' });

    const res = await request(app)
      .get('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].company).toBe('Acme Corp');
  });

  it('filters by status query param', async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp); // status: Applied

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, company: 'Beta', status: 'Saved' });

    const res = await request(app)
      .get('/api/applications?status=Applied')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.every((a) => a.status === 'Applied')).toBe(true);
  });

  it('searches by company name', async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, company: 'Beta Corp' });

    const res = await request(app)
      .get('/api/applications?search=Acme')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].company).toBe('Acme Corp');
  });

  it('does not crash when search contains regex special chars like ( or +', async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, company: 'C++ Labs' });

    // "(" alone is an invalid regex — must not return 500
    const res1 = await request(app)
      .get('/api/applications?search=(')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res1.statusCode).toBe(200);

    // "c++" contains unescaped + — must not throw
    const res2 = await request(app)
      .get('/api/applications?search=c%2B%2B')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res2.statusCode).toBe(200);

    // Should actually find the C++ Labs entry
    expect(res2.body.data.some((a) => a.company === 'C++ Labs')).toBe(true);
  });

  it('sorts by deadline ascending', async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, deadline: '2025-06-01' });

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, company: 'Beta', deadline: '2025-01-01' });

    const res = await request(app)
      .get('/api/applications?sortBy=deadline_asc')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    const deadlines = res.body.data.map((a) => a.deadline);
    expect(new Date(deadlines[0]) <= new Date(deadlines[1])).toBe(true);
  });
});

// ── Single application ──────────────────────────────────────
describe('GET /api/applications/:id', () => {
  it('returns the full application', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const id = create.body.data._id;

    const res = await request(app)
      .get(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data._id).toBe(id);
  });

  it('returns 403 if another user tries to access the application', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const id = create.body.data._id;

    const res = await request(app)
      .get(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.statusCode).toBe(403);
  });

  it('returns 404 for a non-existent id', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/applications/${fakeId}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(res.statusCode).toBe(404);
  });
});

// ── Update ──────────────────────────────────────────────────
describe('PUT /api/applications/:id', () => {
  it('updates the application and records status history', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const id = create.body.data._id;

    const res = await request(app)
      .put(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'Interview' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('Interview');
    expect(res.body.data.statusHistory).toHaveLength(2);
    expect(res.body.data.statusHistory[1].status).toBe('Interview');
  });

  it('ignores user and statusHistory supplied in the update body', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const forgedUserId = new mongoose.Types.ObjectId().toString();
    const owner = await User.findOne({ email: userA.email });

    const res = await request(app)
      .put(`/api/applications/${create.body.data._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        user: forgedUserId,
        statusHistory: [{ status: 'Offer', changedAt: '2025-01-01T00:00:00.000Z' }],
        status: 'Interview',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.user).toBe(owner._id.toString());
    expect(res.body.data.user).not.toBe(forgedUserId);
    expect(res.body.data.statusHistory.map(({ status }) => status)).toEqual([
      sampleApp.status,
      'Interview',
    ]);

    const persisted = await Application.findById(create.body.data._id);
    expect(persisted.user.toString()).toBe(owner._id.toString());
    expect(persisted.statusHistory.map(({ status }) => status)).toEqual([
      sampleApp.status,
      'Interview',
    ]);
  });

  it('returns 403 when another user tries to update', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const id = create.body.data._id;

    const res = await request(app)
      .put(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'Offer' });

    expect(res.statusCode).toBe(403);
  });

  it.each([
    ['malformed applied date', { appliedDate: 'not-a-date' }],
    ['impossible applied date', { appliedDate: '2025-02-30' }],
    ['malformed deadline', { deadline: 'not-a-date' }],
    ['impossible deadline', { deadline: '2025-02-30' }],
    ['overlong notes', { notes: 'x'.repeat(5001) }],
    ['non-HTTP job link', { jobLink: 'javascript:alert(1)' }],
  ])('rejects %s during update', async (_label, invalidFields) => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);

    const res = await request(app)
      .put(`/api/applications/${create.body.data._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(invalidFields);

    expect(res.statusCode).toBe(400);
  });

  it.each([
    ['company', { company: 'c'.repeat(121) }],
    ['role', { role: 'r'.repeat(121) }],
    ['location', { location: 'l'.repeat(121) }],
    ['job link', { jobLink: `${maxLengthJobLink}a` }],
    ['notes', { notes: 'n'.repeat(5001) }],
  ])('rejects a %s longer than its maximum during update', async (_label, invalidFields) => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);

    const res = await request(app)
      .put(`/api/applications/${create.body.data._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send(invalidFields);

    expect(res.statusCode).toBe(400);
  });

  it('accepts applied dates and deadlines at valid date boundaries during update', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);

    const res = await request(app)
      .put(`/api/applications/${create.body.data._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ appliedDate: '2024-02-29', deadline: '2025-12-31' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.appliedDate).toContain('2024-02-29');
    expect(res.body.data.deadline).toContain('2025-12-31');
  });
});

// ── Delete ──────────────────────────────────────────────────
describe('DELETE /api/applications/:id', () => {
  it('deletes the application', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const id = create.body.data._id;

    const res = await request(app)
      .delete(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);

    const check = await request(app)
      .get(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(check.statusCode).toBe(404);
  });

  it('returns 403 when another user tries to delete', async () => {
    const create = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send(sampleApp);
    const id = create.body.data._id;

    const res = await request(app)
      .delete(`/api/applications/${id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.statusCode).toBe(403);
  });
});

// ── Dashboard ───────────────────────────────────────────────
describe('GET /api/applications/dashboard', () => {
  it('returns correct status counts', async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, status: 'Applied' });

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, company: 'Beta', status: 'Interview' });

    const res = await request(app)
      .get('/api/applications/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.counts.Applied).toBe(1);
    expect(res.body.data.counts.Interview).toBe(1);
    expect(res.body.data.counts.Saved).toBe(0);
  });

  it('identifies overdue Saved applications', async () => {
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, status: 'Saved', deadline: '2000-01-01' });

    const res = await request(app)
      .get('/api/applications/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.overdue.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.overdue.every((a) => a.status === 'Saved')).toBe(true);
  });

  it('does not include Applied-with-past-deadline in overdue', async () => {
    // Applied + past deadline — must NOT appear in overdue (spec FR-5.3: Saved only)
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ...sampleApp, status: 'Applied', deadline: '2000-01-01' });

    const res = await request(app)
      .get('/api/applications/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data.overdue.every((a) => a.status === 'Saved')).toBe(true);
  });
});
