// Farms, crops, livestock, money and community.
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
const cropNames = [];
const tagNames = [];
const PASSWORD = 'correct-horse';
const RUN = Math.random().toString(36).slice(2, 8);

before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${server.address().port}/api/v1`;
});

after(async () => {
    await prisma.user.deleteMany({ where: { phone: { in: phones } } });
    await prisma.crop.deleteMany({ where: { nameEn: { in: cropNames } } });
    await prisma.tag.deleteMany({ where: { name: { in: tagNames } } });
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
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    const json = text ? JSON.parse(text) : {};
    return { status: res.status, data: json.data, error: json.error, json, text };
}

// Calls and checks the status in one go; returns the response's data.
async function ok(status, method, path, body, token) {
    const res = await call(method, path, body, token);
    assert.equal(res.status, status, `${method} ${path}: ${res.text}`);
    return res.data;
}

async function register(name = 'Dara') {
    const local = `1${Math.floor(Math.random() * 1e8).toString().padStart(8, '0')}`;
    phones.push(`+855${local}`);
    const data = await ok(201, 'POST', '/auth/register', { fullName: name, phone: `0${local}`, password: PASSWORD });
    return { id: data.user.id, token: data.accessToken };
}

async function makeAdmin(user) {
    await prisma.user.update({ where: { id: user.id }, data: { role: 'admin' } });
}

async function anyCrop(token) {
    const crops = await ok(200, 'GET', '/crops?q=rice', undefined, token);
    if (crops.length) return crops[0];
    // The seed has not run on the test database: make one as an admin.
    const admin = await register('Admin');
    await makeAdmin(admin);
    cropNames.push(`Rice ${RUN}`);
    return ok(201, 'POST', '/crops', { nameEn: `Rice ${RUN}`, nameKm: 'ស្រូវ', category: 'rice', growDays: 120 }, admin.token);
}

async function category(token, type) {
    const categories = await ok(200, 'GET', `/categories?type=${type}`, undefined, token);
    if (categories.length) return categories[0];
    return ok(201, 'POST', '/categories', { name: `Test ${type}`, type }, token);
}

test('farms are private to their owner', async () => {
    const owner = await register();
    const other = await register();
    const farm = await ok(201, 'POST', '/farms', { name: 'Home farm', province: 'Takeo', areaHa: 2.5 }, owner.token);
    assert.equal(farm.areaHa, 2.5);
    assert.equal(farm.plotCount, 0);

    assert.equal((await ok(200, 'GET', '/farms', undefined, owner.token)).length, 1);
    assert.equal((await ok(200, 'GET', '/farms', undefined, other.token)).length, 0);
    await ok(404, 'GET', `/farms/${farm.id}`, undefined, other.token);
    await ok(404, 'PATCH', `/farms/${farm.id}`, { name: 'Mine now' }, other.token);
    await ok(404, 'POST', `/farms/${farm.id}/plots`, { name: 'Sneaky' }, other.token);
    await ok(404, 'GET', '/farms/not-a-uuid', undefined, owner.token);
    await ok(401, 'GET', '/farms');
});

test('plots, plantings, activities and harvests', async () => {
    const user = await register();
    const crop = await anyCrop(user.token);
    const farm = await ok(201, 'POST', '/farms', { name: 'Rice farm', province: 'Battambang' }, user.token);
    const plot = await ok(201, 'POST', `/farms/${farm.id}/plots`, { name: 'North field', areaHa: 1 }, user.token);

    // harvestDue is worked out from the crop's growing days when not given.
    const planting = await ok(201, 'POST', `/plots/${plot.id}/plantings`,
        { cropId: crop.id, plantedOn: '2026-06-01' }, user.token);
    assert.equal(planting.status, 'growing');
    assert.equal(planting.crop.id, crop.id);
    if (crop.growDays) {
        const due = new Date(Date.UTC(2026, 5, 1) + crop.growDays * 86400000).toISOString().slice(0, 10);
        assert.equal(planting.harvestDue, due);
    }

    const bad = await call('POST', `/plots/${plot.id}/plantings`,
        { cropId: crop.id, plantedOn: '2026-06-01', harvestDue: '2026-05-01' }, user.token);
    assert.equal(bad.status, 400);
    assert.ok(bad.error.fields.harvestDue);

    await ok(201, 'POST', `/plantings/${planting.id}/activities`, { type: 'fertilize', doneOn: '2026-06-20' }, user.token);
    await ok(201, 'POST', `/plantings/${planting.id}/harvests`,
        { harvestedOn: '2026-10-01', quantity: 3.25, unit: 'ton' }, user.token);
    await ok(200, 'PATCH', `/plantings/${planting.id}`, { status: 'harvested' }, user.token);

    const detail = await ok(200, 'GET', `/plantings/${planting.id}`, undefined, user.token);
    assert.equal(detail.status, 'harvested');
    assert.equal(detail.activities.length, 1);
    assert.equal(detail.harvests[0].quantity, 3.25);
    assert.deepEqual(detail.money, []);

    const growing = await ok(200, 'GET', `/farms/${farm.id}/plantings?status=growing`, undefined, user.token);
    assert.equal(growing.length, 0);
});

test('only admins change the crop list', async () => {
    const user = await register();
    await ok(403, 'POST', '/crops', { nameEn: 'Durian', nameKm: 'ធុរេន', category: 'fruit' }, user.token);
    await makeAdmin(user);
    cropNames.push(`Durian ${RUN}`);
    const crop = await ok(201, 'POST', '/crops', { nameEn: `Durian ${RUN}`, nameKm: 'ធុរេន', category: 'fruit' }, user.token);
    await ok(409, 'POST', '/crops', { nameEn: `Durian ${RUN}`, nameKm: 'ធុរេន', category: 'fruit' }, user.token);
    await ok(204, 'DELETE', `/crops/${crop.id}`, undefined, user.token);
});

test('animals, health reminders and production logs', async () => {
    const user = await register();
    const farm = await ok(201, 'POST', '/farms', { name: 'Chicken farm', province: 'Kandal' }, user.token);
    const flock = await ok(201, 'POST', `/farms/${farm.id}/animals`, { species: 'chicken', quantity: 50 }, user.token);
    assert.equal(flock.quantity, 50);
    assert.equal(flock.status, 'active');

    const soon = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    await ok(201, 'POST', `/animals/${flock.id}/health-records`,
        { type: 'vaccine', doneOn: '2026-12-01', nextDue: soon }, user.token);
    const due = await ok(200, 'GET', `/farms/${farm.id}/health-due?days=7`, undefined, user.token);
    assert.equal(due.length, 1);
    assert.equal(due[0].animal.species, 'chicken');

    await ok(201, 'POST', `/animals/${flock.id}/production-logs`,
        { type: 'eggs', quantity: 42, unit: 'eggs', loggedOn: '2026-12-15' }, user.token);
    const logs = await ok(200, 'GET', `/animals/${flock.id}/production-logs`, undefined, user.token);
    assert.equal(logs[0].quantity, 42);

    await ok(400, 'POST', `/farms/${farm.id}/animals`, { species: 'dragon' }, user.token);
});

test('money: transactions, summary and profit per planting', async () => {
    const user = await register();
    const crop = await anyCrop(user.token);
    const farm = await ok(201, 'POST', '/farms', { name: 'Money farm', province: 'Siem Reap' }, user.token);
    const otherFarm = await ok(201, 'POST', '/farms', { name: 'Second farm', province: 'Siem Reap' }, user.token);
    const plot = await ok(201, 'POST', `/farms/${farm.id}/plots`, { name: 'Plot A' }, user.token);
    const planting = await ok(201, 'POST', `/plots/${plot.id}/plantings`,
        { cropId: crop.id, plantedOn: '2026-05-01' }, user.token);
    const expense = await category(user.token, 'expense');
    const income = await category(user.token, 'income');

    const spent = await ok(201, 'POST', `/farms/${farm.id}/transactions`, {
        categoryId: expense.id, amount: 120.5, currency: 'USD', occurredOn: '2026-05-02', plantingId: planting.id,
    }, user.token);
    assert.equal(spent.type, 'expense'); // taken from the category
    assert.equal(spent.amount, 120.5);
    await ok(201, 'POST', `/farms/${farm.id}/transactions`, {
        categoryId: income.id, amount: 400, currency: 'USD', occurredOn: '2026-10-05', plantingId: planting.id,
    }, user.token);
    await ok(201, 'POST', `/farms/${farm.id}/transactions`, {
        categoryId: expense.id, amount: 20000, currency: 'KHR', occurredOn: '2026-10-06',
    }, user.token);

    // A planting from another farm cannot be linked.
    const wrong = await call('POST', `/farms/${otherFarm.id}/transactions`, {
        categoryId: expense.id, amount: 1, currency: 'USD', occurredOn: '2026-10-06', plantingId: planting.id,
    }, user.token);
    assert.equal(wrong.status, 400);
    assert.ok(wrong.error.fields.plantingId);

    const summary = await ok(200, 'GET', `/farms/${farm.id}/summary`, undefined, user.token);
    const usd = summary.totals.find((t) => t.currency === 'USD');
    const khr = summary.totals.find((t) => t.currency === 'KHR');
    assert.deepEqual(usd, { currency: 'USD', income: 400, expense: 120.5, profit: 279.5 });
    assert.deepEqual(khr, { currency: 'KHR', income: 0, expense: 20000, profit: -20000 });

    const detail = await ok(200, 'GET', `/plantings/${planting.id}`, undefined, user.token);
    assert.deepEqual(detail.money, [{ currency: 'USD', income: 400, expense: 120.5, profit: 279.5 }]);

    // Paging: 2 per page, newest first.
    const page1 = await call('GET', `/farms/${farm.id}/transactions?limit=2`, undefined, user.token);
    assert.equal(page1.data.length, 2);
    assert.equal(page1.data[0].occurredOn, '2026-10-06');
    const page2 = await call('GET', `/farms/${farm.id}/transactions?limit=2&cursor=${page1.json.nextCursor}`,
        undefined, user.token);
    assert.equal(page2.data.length, 1);
    assert.equal(page2.json.nextCursor, null);

    const byDate = await call('GET', `/farms/${farm.id}/transactions?from=2026-10-01&to=2026-10-31`,
        undefined, user.token);
    assert.equal(byDate.data.length, 2);
});

test('categories: own ones can change, built-in ones cannot, used ones stay', async () => {
    const user = await register();
    const farm = await ok(201, 'POST', '/farms', { name: 'Farm', province: 'Kampot' }, user.token);
    const mine = await ok(201, 'POST', '/categories', { name: 'Pepper poles', type: 'expense' }, user.token);
    assert.equal(mine.builtIn, false);
    await ok(200, 'PATCH', `/categories/${mine.id}`, { name: 'Poles' }, user.token);
    await ok(201, 'POST', `/farms/${farm.id}/transactions`,
        { categoryId: mine.id, amount: 5, currency: 'USD', occurredOn: '2026-12-01' }, user.token);
    const inUse = await call('DELETE', `/categories/${mine.id}`, undefined, user.token);
    assert.equal(inUse.status, 409);
    assert.equal(inUse.error.code, 'IN_USE');

    const builtIn = (await ok(200, 'GET', '/categories', undefined, user.token)).find((c) => c.builtIn);
    if (builtIn) await ok(404, 'PATCH', `/categories/${builtIn.id}`, { name: 'Hacked' }, user.token);

    const other = await register();
    const theirs = await ok(200, 'GET', '/categories', undefined, other.token);
    assert.ok(!theirs.some((c) => c.id === mine.id));
});

test('community: ask, answer, vote, accept and comment', async () => {
    const asker = await register('Asker');
    const helper = await register('Helper');
    const tag = `pest-${RUN}`;
    tagNames.push(tag);

    const question = await ok(201, 'POST', '/questions', {
        title: 'Brown spots on rice leaves',
        body: 'What can I spray?',
        tags: [tag, tag.toUpperCase()],
        images: ['https://example.com/leaf.jpg'],
    }, asker.token);
    assert.deepEqual(question.tags, [tag]);
    assert.deepEqual(question.images, ['https://example.com/leaf.jpg']);
    assert.equal(question.author.fullName, 'Asker');

    const answer = await ok(201, 'POST', `/questions/${question.id}/answers`, { body: 'Try a fungicide.' }, helper.token);

    await ok(403, 'PUT', `/questions/${question.id}/vote`, { value: 1 }, asker.token);
    assert.deepEqual(await ok(200, 'PUT', `/questions/${question.id}/vote`, { value: 1 }, helper.token),
        { score: 1, myVote: 1 });
    assert.deepEqual(await ok(200, 'PUT', `/questions/${question.id}/vote`, { value: -1 }, helper.token),
        { score: -1, myVote: -1 });
    await ok(200, 'PUT', `/answers/${answer.id}/vote`, { value: 1 }, asker.token);

    await ok(403, 'POST', `/answers/${answer.id}/accept`, undefined, helper.token);
    const accepted = await ok(200, 'POST', `/answers/${answer.id}/accept`, undefined, asker.token);
    assert.equal(accepted.isAccepted, true);

    await ok(201, 'POST', `/answers/${answer.id}/comments`, { body: 'Thank you!' }, asker.token);
    await ok(403, 'PATCH', `/questions/${question.id}`, { title: 'Edited by someone else' }, helper.token);

    const detail = await ok(200, 'GET', `/questions/${question.id}`, undefined, helper.token);
    assert.equal(detail.score, -1);
    assert.equal(detail.myVote, -1);
    assert.equal(detail.answers[0].score, 1);
    assert.equal(detail.answers[0].isAccepted, true);
    assert.equal(detail.answers[0].comments[0].body, 'Thank you!');

    const list = await call('GET', `/questions?tag=${tag}`, undefined, helper.token);
    assert.equal(list.data.length, 1);
    assert.equal(list.data[0].answerCount, 1);
    assert.equal(list.data[0].hasAcceptedAnswer, true);

    await ok(200, 'PATCH', `/questions/${question.id}`, { status: 'closed' }, asker.token);
    const closed = await call('POST', `/questions/${question.id}/answers`, { body: 'Late answer' }, helper.token);
    assert.equal(closed.status, 409);
    assert.equal(closed.error.code, 'QUESTION_CLOSED');

    // Admins can remove anyone's post.
    await ok(403, 'DELETE', `/questions/${question.id}`, undefined, helper.token);
    await makeAdmin(helper);
    await ok(204, 'DELETE', `/questions/${question.id}`, undefined, helper.token);
    await ok(404, 'GET', `/questions/${question.id}`, undefined, asker.token);
});

test('deleting a farm removes everything on it', async () => {
    const user = await register();
    const crop = await anyCrop(user.token);
    const farm = await ok(201, 'POST', '/farms', { name: 'Old farm', province: 'Pursat' }, user.token);
    const plot = await ok(201, 'POST', `/farms/${farm.id}/plots`, { name: 'Field' }, user.token);
    const planting = await ok(201, 'POST', `/plots/${plot.id}/plantings`,
        { cropId: crop.id, plantedOn: '2026-01-01' }, user.token);
    await ok(204, 'DELETE', `/farms/${farm.id}`, undefined, user.token);
    await ok(404, 'GET', `/plantings/${planting.id}`, undefined, user.token);
    await ok(404, 'GET', `/plots/${plot.id}`, undefined, user.token);
});
