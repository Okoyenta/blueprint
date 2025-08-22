import { describe, it, expect, afterAll } from '@jest/globals';
import { createProxy, getProxyById, updateProxy, deleteProxy, getAllProxies } from '../src/services/core/proxyService.js';

describe('Proxy Service (Integration)', () => {
  let testProxyId;

  afterAll(async () => {
    if (testProxyId) {
      await deleteProxy(testProxyId);
    }
  });

  it('should create a proxy', async () => {
    const proxyData = { proxy_url: `http://proxy.test.${Date.now()}.com` };
    const result = await createProxy(proxyData);
    testProxyId = result.id;

    expect(result).toBeDefined();
    expect(result.id).toBe(testProxyId);
    expect(result.proxy_url).toBe(proxyData.proxy_url);
  });

  it('should get a proxy by ID', async () => {
    const result = await getProxyById(testProxyId);
    expect(result).toBeDefined();
    expect(result.id).toBe(testProxyId);
  });

  it('should update a proxy', async () => {
    await updateProxy(testProxyId, { status: 'dead' });
    const updated = await getProxyById(testProxyId);
    expect(updated.status).toBe('dead');
  });

  it('should get all proxies', async () => {
    const results = await getAllProxies();
    expect(Array.isArray(results)).toBe(true);
    const found = results.some(p => p.id === testProxyId);
    expect(found).toBe(true);
  });

  it('should delete a proxy', async () => {
    await deleteProxy(testProxyId);
    const result = await getProxyById(testProxyId);
    expect(result).toBeNull();
    testProxyId = null;
  });
});
