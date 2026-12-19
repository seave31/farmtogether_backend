// Writes to TEST_DATABASE_URL, never to DATABASE_URL.
require('dotenv').config({ quiet: true });
if (!process.env.TEST_DATABASE_URL) throw new Error('Set TEST_DATABASE_URL to run the tests.');
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.JWT_SECRET ||= 'x'.repeat(32);

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const prisma = require('../src/db');

let server;
let base;
const phones = [];
const PASSWORD = 'correct-horse';

before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
    await prisma.user.deleteMany({ where: { phone: { in: phones } } });
    await prisma.$disconnect();
    server.close();
});

async function call(method, path, body, token) {
    const res = await fetch(base + path, {
        method,
        headers: {
            'content-type': 'application/json',
            ...(token && { authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    return { status: res.status, data: json.data, error: json.error, text };
}

function newPhone() {
    const local = `1${Math.floor(Math.random() * 1e8).toString().padStart(8, '0')}`;
    phones.push(`+855${local}`);
    return `0${local}`;
}

async function register() {
    const phone = newPhone();
    const res = await call('POST', '/auth/register', { fullName: 'Sokha', phone, password: PASSWORD });
    assert.equal(res.status, 201, res.text);
    return { phone, ...res.data };
}

test('register, then read own profile', async () => {
    const { phone, user, accessToken } = await register();
    assert.equal(user.phone, `+855${phone.slice(1)}`);
    assert.equal(user.role, 'farmer');
    const me = await call('GET', '/users/me', undefined, accessToken);
    assert.equal(me.status, 200);
    assert.equal(me.data.id, user.id);
    assert.doesNotMatch(me.text, /password/i);
});

test('the same phone in another format is a duplicate', async () => {
    const { phone } = await register();
    const res = await call('POST', '/auth/register', {
        fullName: 'Other', phone: `+855 ${phone.slice(1)}`, password: PASSWORD,
    });
    assert.equal(res.status, 409);
    assert.equal(res.error.code, 'PHONE_TAKEN');
});

test('role and status cannot be set by the user', async () => {
    const res = await call('POST', '/auth/register', {
        fullName: 'Eve', phone: newPhone(), password: PASSWORD, role: 'admin',
    });
    assert.equal(res.status, 400);
    assert.ok(res.error.fields.role);
    const { accessToken } = await register();
    for (const body of [{ role: 'admin' }, { status: 'active' }]) {
        assert.equal((await call('PATCH', '/users/me', body, accessToken)).status, 400);
    }
});

test('invalid input returns 400', async () => {
    assert.equal((await call('POST', '/auth/register', '{bad')).error.code, 'INVALID_JSON');
    assert.equal((await call('POST', '/auth/register')).status, 400);
    const res = await call('POST', '/auth/register', { fullName: '', phone: '123', password: 'short' });
    assert.equal(res.status, 400);
    assert.deepEqual(Object.keys(res.error.fields).sort(), ['fullName', 'password', 'phone']);
});

test('protected routes refuse missing and invalid tokens', async () => {
    assert.equal((await call('GET', '/users/me')).status, 401);
    assert.equal((await call('GET', '/users/me', undefined, 'nonsense')).status, 401);
});

test('login limits failed attempts', async () => {
    const { phone } = await register();
    assert.equal((await call('POST', '/auth/login', { phone, password: PASSWORD })).status, 200);
    for (let i = 0; i < 10; i++) {
        const res = await call('POST', '/auth/login', { phone, password: 'wrong' });
        assert.equal(res.error.code, 'INVALID_CREDENTIALS');
    }
    assert.equal((await call('POST', '/auth/login', { phone, password: PASSWORD })).status, 429);
});

test('a refresh token works once, even with simultaneous requests', async () => {
    const { refreshToken } = await register();
    const results = await Promise.all(
        [1, 2, 3].map(() => call('POST', '/auth/refresh', { refreshToken })),
    );
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 401, 401]);
});

test('logout revokes the refresh token', async () => {
    const { refreshToken } = await register();
    assert.equal((await call('POST', '/auth/logout', { refreshToken })).status, 204);
    assert.equal((await call('POST', '/auth/refresh', { refreshToken })).status, 401);
});

test('update profile and replace interests', async () => {
    const { accessToken } = await register();
    const first = await call('PATCH', '/users/me', {
        province: 'Takeo',
        bio: 'កសិករ',
        interests: [
            { type: 'crop', name: 'Chili' },
            { type: 'crop', name: 'chili ' },
            { type: 'livestock', name: 'pig' },
        ],
    }, accessToken);
    assert.equal(first.status, 200, first.text);
    assert.equal(first.data.bio, 'កសិករ');
    assert.equal(first.data.interests.length, 2);
    const second = await call('PATCH', '/users/me', {
        interests: [{ type: 'crop', name: 'rice' }],
    }, accessToken);
    assert.deepEqual(second.data.interests, [{ type: 'crop', name: 'rice' }]);
    assert.equal(second.data.province, 'Takeo');
});

test('changing the password logs out other devices', async () => {
    const { phone, accessToken, refreshToken } = await register();
    const wrong = await call('PUT', '/users/me/password', {
        currentPassword: 'wrong', newPassword: 'new-password',
    }, accessToken);
    assert.equal(wrong.error.code, 'WRONG_PASSWORD');
    const changed = await call('PUT', '/users/me/password', {
        currentPassword: PASSWORD, newPassword: 'new-password',
    }, accessToken);
    assert.equal(changed.status, 200);
    assert.equal((await call('POST', '/auth/refresh', { refreshToken })).status, 401);
    assert.equal((await call('POST', '/auth/refresh', { refreshToken: changed.data.refreshToken })).status, 200);
    assert.equal((await call('POST', '/auth/login', { phone, password: PASSWORD })).status, 401);
    assert.equal((await call('POST', '/auth/login', { phone, password: 'new-password' })).status, 200);
});

test('a suspended user is blocked immediately', async () => {
    const { phone, user, accessToken, refreshToken } = await register();
    await prisma.user.update({ where: { id: user.id }, data: { status: 'suspended' } });
    assert.equal((await call('GET', '/users/me', undefined, accessToken)).error.code, 'ACCOUNT_SUSPENDED');
    assert.equal((await call('POST', '/auth/login', { phone, password: PASSWORD })).status, 403);
    assert.equal((await call('POST', '/auth/refresh', { refreshToken })).status, 401);
});

test('a deleted account cannot be used', async () => {
    const { phone, accessToken } = await register();
    assert.equal((await call('DELETE', '/users/me', { password: PASSWORD }, accessToken)).status, 204);
    assert.equal((await call('GET', '/users/me', undefined, accessToken)).status, 401);
    assert.equal((await call('POST', '/auth/login', { phone, password: PASSWORD })).status, 401);
});
