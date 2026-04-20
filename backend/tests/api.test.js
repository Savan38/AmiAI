const request = require('supertest');

const createApp = require('../src/app');

describe('API health', () => {
  it('returns healthy message', async () => {
    const app = createApp();
    const response = await request(app).get('/api/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('returns 404 for unknown route', async () => {
    const app = createApp();
    const response = await request(app).get('/api/unknown');

    expect(response.statusCode).toBe(404);
  });
});
