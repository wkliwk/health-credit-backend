import request from 'supertest';
import { app } from '../app';
import { getJwtSecret, assertConfig, getAllowedOrigins } from '../config';

const originalSecret = process.env.JWT_SECRET;
const originalCors = process.env.CORS_ORIGIN;

afterEach(() => {
  process.env.JWT_SECRET = originalSecret;
  if (originalCors === undefined) delete process.env.CORS_ORIGIN;
  else process.env.CORS_ORIGIN = originalCors;
});

describe('JWT secret configuration', () => {
  it('throws when JWT_SECRET is missing', () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET/);
    expect(() => assertConfig()).toThrow(/JWT_SECRET/);
  });

  it('throws when JWT_SECRET is shorter than 32 characters', () => {
    process.env.JWT_SECRET = 'too-short';
    expect(() => getJwtSecret()).toThrow(/32/);
  });

  it('accepts a 32+ character secret', () => {
    process.env.JWT_SECRET = 'x'.repeat(32);
    expect(getJwtSecret()).toBe('x'.repeat(32));
  });

  it('rejects tokens when the secret is missing (no fallback)', async () => {
    delete process.env.JWT_SECRET;
    const res = await request(app)
      .get('/api/documents')
      .set('Authorization', 'Bearer abc.def.ghi');
    expect(res.status).toBe(401);
  });
});

describe('CORS allow-list', () => {
  it('parses a comma-separated list and ignores wildcard', () => {
    process.env.CORS_ORIGIN = 'https://a.example, https://b.example,*';
    expect(getAllowedOrigins()).toEqual(['https://a.example', 'https://b.example']);
  });

  it('sends no CORS header for a non-listed origin', async () => {
    process.env.CORS_ORIGIN = 'https://app.example';
    const res = await request(app).get('/api/health').set('Origin', 'https://other.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('allows a listed origin', async () => {
    process.env.CORS_ORIGIN = 'https://app.example';
    const res = await request(app).get('/api/health').set('Origin', 'https://app.example');
    expect(res.headers['access-control-allow-origin']).toBe('https://app.example');
  });

  it('denies cross-origin by default when CORS_ORIGIN is unset', async () => {
    delete process.env.CORS_ORIGIN;
    const res = await request(app).get('/api/health').set('Origin', 'https://app.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('JSON body limit', () => {
  it('returns 413 for an oversized JSON body', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@example.com', password: 'x'.repeat(1024 * 1024) });
    expect(res.status).toBe(413);
  });
});
