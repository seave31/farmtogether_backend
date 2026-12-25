// Repository: the only place that queries the transactions table.
const prisma = require('../db');
const { paginate } = require('./paginate');

const withRefs = {
    category: true,
    planting: { select: { id: true, crop: { select: { nameEn: true, nameKm: true } } } },
    animal: { select: { id: true, species: true, tag: true } },
};

// Turns list filters into a Prisma `where`. `from` and `to` include both days.
function buildWhere({ farmId, from, to, type, categoryId, plantingId, animalId }) {
    return {
        ...(farmId && { farmId }),
        ...(type && { type }),
        ...(categoryId && { categoryId }),
        ...(plantingId && { plantingId }),
        ...(animalId && { animalId }),
        ...((from || to) && { occurredOn: { ...(from && { gte: from }), ...(to && { lte: to }) } }),
    };
}

const list = (filters, { limit, cursor }) =>
    paginate(prisma.transaction, {
        where: buildWhere(filters),
        orderBy: [{ occurredOn: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
        include: withRefs,
        limit,
        cursor,
    });

// Finds the transaction only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.transaction.findFirst({ where: { id, farm: { ownerId } }, include: withRefs });

const create = (data) => prisma.transaction.create({ data, include: withRefs });

const update = (id, data) => prisma.transaction.update({ where: { id }, data, include: withRefs });

const remove = (id) => prisma.transaction.delete({ where: { id } });

// Sums per currency and type: [{ currency, type, _sum: { amount } }].
const totals = (filters) =>
    prisma.transaction.groupBy({
        by: ['currency', 'type'],
        where: buildWhere(filters),
        _sum: { amount: true },
    });

// Sums per category, currency and type.
const totalsByCategory = (filters) =>
    prisma.transaction.groupBy({
        by: ['categoryId', 'currency', 'type'],
        where: buildWhere(filters),
        _sum: { amount: true },
    });

module.exports = { list, findOwned, create, update, remove, totals, totalsByCategory };
