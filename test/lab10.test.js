const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { createStore } = require('../lab10-server');

test('Lab 10 SQLite operations persist and validate data', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'lab10-store-'));
  let server;
  let base;
  let cookie = '';

  async function start() {
    server = createStore(path.join(dir, 'lab10.sqlite'));
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  }
  async function stop() {
    await new Promise(resolve => server.close(resolve));
  }
  async function request(route, method = 'GET', body, expected = 200) {
    const response = await fetch(`${base}/api/${route}`, {
      method,
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: body ? JSON.stringify(body) : undefined
    });
    const text = await response.clone().text();
    assert.equal(response.status, expected, text);
    const setCookie = response.headers.get('set-cookie');
    if (setCookie) cookie = setCookie.split(';')[0];
    return text ? response.json() : null;
  }

  try {
    await start();
    assert.equal((await request('products')).length, 4);

    const product = await request('products', 'POST', {
      name: 'Lab 10 Test', description: 'Database test product', category: 'Test', price: 500, image: 'images/bottle.svg'
    }, 201);
    await request(`products/${product.id}`, 'PATCH', { price: -1 }, 400);
    assert.equal((await request(`products/${product.id}`, 'PATCH', { price: 600 })).price, 600);

    await request('auth/signup', 'POST', {
      name: 'Student User', email: 'student@example.com', password: 'secure-password'
    }, 201);
    await request('auth/signup', 'POST', {
      name: 'Student User', email: 'student@example.com', password: 'secure-password'
    }, 409);

    await request('cart/items', 'POST', { productId: product.id, quantity: 2 }, 201);
    await request(`cart/items/${product.id}`, 'PATCH', { quantity: 0 }, 400);
    assert.equal((await request(`cart/items/${product.id}`, 'PATCH', { quantity: 3 })).total, 2100);

    await stop();
    await start();
    await request('auth/me');
    assert.equal((await request('cart')).items[0].quantity, 3);

    const order = await request('orders', 'POST', {
      firstName: 'Student', lastName: 'User', email: 'student@example.com',
      address: 'University Road', city: 'Karachi', postalCode: '74000'
    }, 201);
    assert.equal(order.total, 2100);
    assert.equal(order.items[0].quantity, 3);
    assert.equal((await request('cart')).items.length, 0);

    await request(`products/${product.id}`, 'DELETE');
    await stop();
    await start();
    const saved = await request(`orders/${order.id}`);
    assert.equal(saved.items[0].name, 'Lab 10 Test');
    assert.equal(saved.delivery.city, 'Karachi');

    await request('auth/logout', 'POST');
    await request('auth/login', 'POST', { email: 'student@example.com', password: 'wrong-password' }, 401);
    await request('auth/login', 'POST', { email: 'student@example.com', password: 'secure-password' });
  } finally {
    if (server?.listening) await stop();
    rmSync(dir, { recursive: true, force: true });
  }
});
