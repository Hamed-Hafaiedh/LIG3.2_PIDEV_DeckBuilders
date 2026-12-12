import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import createApp from '../src/app.js';
import User from '../src/models/User.js';
import Skill from '../src/models/Skill.js';

process.env.JWT_SECRET = 'test-secret-key';

const ADMIN_ID = '65f000000000000000000001';
const DEV_ID = '65f000000000000000000002';
const SKILL_ID = '65f000000000000000000099';

const makeToken = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1h' });

const makeChain = (result) => ({
  select() { return this; },
  sort() { return this; },
  skip() { return this; },
  limit() { return this; },
  lean: async () => result,
});

describe('Admin APIs — US-W41 & US-W47', () => {
  let app;
  const originals = {};

  beforeEach(() => {
    app = createApp();
    originals.userFindById = User.findById;
    originals.userFind = User.find;
    originals.userCountDocuments = User.countDocuments;
    originals.skillFind = Skill.find;
    originals.skillFindOne = Skill.findOne;
    originals.skillFindById = Skill.findById;
    originals.skillFindByIdAndDelete = Skill.findByIdAndDelete;
    originals.skillCreate = Skill.create;
    originals.skillCountDocuments = Skill.countDocuments;
    originals.skillAggregate = Skill.aggregate;

    User.findById = async (id) => {
      if (id === ADMIN_ID) {
        return { _id: ADMIN_ID, role: 'admin', isActive: true, email: 'admin@devondeck.tn' };
      }
      if (id === DEV_ID) {
        return { _id: DEV_ID, role: 'developer', isActive: true, email: 'dev@devondeck.tn' };
      }
      return null;
    };
  });

  afterEach(() => {
    User.findById = originals.userFindById;
    User.find = originals.userFind;
    User.countDocuments = originals.userCountDocuments;
    Skill.find = originals.skillFind;
    Skill.findOne = originals.skillFindOne;
    Skill.findById = originals.skillFindById;
    Skill.findByIdAndDelete = originals.skillFindByIdAndDelete;
    Skill.create = originals.skillCreate;
    Skill.countDocuments = originals.skillCountDocuments;
    Skill.aggregate = originals.skillAggregate;
  });

  describe('Auth & Role Protection', () => {
    it('rejects unauthenticated requests to /api/admin/users with 401', async () => {
      const res = await request(app).get('/api/admin/users');
      assert.equal(res.status, 401);
    });

    it('rejects non-admin users on /api/admin/skills with 403', async () => {
      const token = makeToken(DEV_ID, 'developer');
      const res = await request(app)
        .post('/api/admin/skills')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Rust', category: 'language' });
      assert.equal(res.status, 403);
    });
  });

  describe('US-W41: GET /api/admin/users', () => {
    it('rejects invalid role query parameter with 400', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      const res = await request(app)
        .get('/api/admin/users?role=superadmin')
        .set('Authorization', `Bearer ${token}`);
      assert.equal(res.status, 400);
    });

    it('returns paginated developers and organizations with counts', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      let capturedFilter;

      User.find = (filter) => {
        capturedFilter = filter;
        return makeChain([
          { _id: DEV_ID, role: 'developer', nom: 'Ben Ali', prenom: 'Youssef', email: 'youssef@devondeck.tn' },
        ]);
      };
      User.countDocuments = async (filter) => {
        if (filter.role === 'developer') return 3;
        if (filter.role === 'organization') return 2;
        return 5;
      };

      const res = await request(app)
        .get('/api/admin/users?role=developer&search=Ben&page=2&limit=2')
        .set('Authorization', `Bearer ${token}`);

      assert.equal(res.status, 200);
      assert.equal(capturedFilter.role, 'developer');
      assert.ok(Array.isArray(capturedFilter.$or));
      assert.equal(res.body.users.length, 1);
      assert.deepEqual(res.body.pagination, {
        total: 3,
        page: 2,
        limit: 2,
        totalPages: 2,
        hasNextPage: false,
        hasPrevPage: true,
      });
      assert.deepEqual(res.body.counts, {
        developers: 3,
        organizations: 2,
        total: 5,
      });
    });

    it('returns 404 when user id is not found on GET /api/admin/users/:id', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      User.findById = (id) => {
        if (id === ADMIN_ID) {
          return Promise.resolve({ _id: ADMIN_ID, role: 'admin', isActive: true, email: 'admin@devondeck.tn' });
        }
        return { select: () => ({ lean: async () => null }) };
      };

      const res = await request(app)
        .get(`/api/admin/users/${SKILL_ID}`)
        .set('Authorization', `Bearer ${token}`);
      assert.equal(res.status, 404);
    });
  });

  describe('US-W47: /api/admin/skills CRUD', () => {
    it('creates a skill with POST /api/admin/skills (201)', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      Skill.findOne = async () => null;
      Skill.create = async (data) => ({
        ...data,
        _id: SKILL_ID,
        toJSON() { return this; },
      });

      const res = await request(app)
        .post('/api/admin/skills')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'TypeScript', category: 'language', description: 'Typed JS' });

      assert.equal(res.status, 201);
      assert.equal(res.body.skill.name, 'TypeScript');
      assert.equal(res.body.skill.createdBy, ADMIN_ID);
    });

    it('rejects duplicate skills case-insensitively with 409', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      Skill.findOne = async () => ({ _id: SKILL_ID, name: 'React' });

      const res = await request(app)
        .post('/api/admin/skills')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'react', category: 'framework' });

      assert.equal(res.status, 409);
    });

    it('rejects empty skill name with 400', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      const res = await request(app)
        .post('/api/admin/skills')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: '   ', category: 'language' });

      assert.equal(res.status, 400);
    });

    it('updates a skill with PUT /api/admin/skills/:id (200)', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      const doc = {
        _id: SKILL_ID,
        name: 'React',
        category: 'library',
        description: 'Old',
        isActive: true,
        async save() { return this; },
        toJSON() { return this; },
      };
      Skill.findById = async () => doc;
      Skill.findOne = async () => null;

      const res = await request(app)
        .put(`/api/admin/skills/${SKILL_ID}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'React 19', category: 'framework', description: 'UI lib' });

      assert.equal(res.status, 200);
      assert.equal(res.body.skill.name, 'React 19');
      assert.equal(res.body.skill.category, 'framework');
    });

    it('deletes a skill with DELETE /api/admin/skills/:id (200)', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      Skill.findByIdAndDelete = async (id) => ({ _id: id, name: 'Vue' });

      const res = await request(app)
        .delete(`/api/admin/skills/${SKILL_ID}`)
        .set('Authorization', `Bearer ${token}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.deletedId, SKILL_ID);
    });

    it('lists skills with pagination and category counts on GET /api/admin/skills', async () => {
      const token = makeToken(ADMIN_ID, 'admin');
      Skill.find = () => makeChain([{ _id: SKILL_ID, name: 'Node.js', category: 'framework' }]);
      Skill.countDocuments = async () => 1;
      Skill.aggregate = async () => [{ _id: 'framework', count: 1 }];

      const res = await request(app)
        .get('/api/admin/skills?category=framework')
        .set('Authorization', `Bearer ${token}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.skills.length, 1);
      assert.equal(res.body.countsByCategory.framework, 1);
    });

    it('lists active skills on public GET /api/skills', async () => {
      Skill.find = () => makeChain([{ _id: SKILL_ID, name: 'JavaScript', category: 'language', isActive: true }]);
      const res = await request(app).get('/api/skills');
      assert.equal(res.status, 200);
      assert.equal(res.body.skills[0].name, 'JavaScript');
    });
  });
});
