// Repository: the only place that queries the categories table.
// Built-in categories have no user_id; everyone sees them.
const prisma = require('../db');

const visibleTo = (userId) => ({ OR: [{ userId: null }, { userId }] });

const listVisible = (userId, type) =>
    prisma.category.findMany({
        where: { ...visibleTo(userId), ...(type && { type }) },
        orderBy: [{ userId: { sort: 'asc', nulls: 'first' } }, { name: 'asc' }],
    });

// A built-in category or one of this user's own.
const findVisible = (id, userId) =>
    prisma.category.findFirst({ where: { id, ...visibleTo(userId) } });

// Only this user's own category (built-in ones cannot be changed).
const findOwned = (id, userId) => prisma.category.findFirst({ where: { id, userId } });

const findByIds = (ids) => prisma.category.findMany({ where: { id: { in: ids } } });

const create = (data) => prisma.category.create({ data });

const update = (id, data) => prisma.category.update({ where: { id }, data });

// Refused by the database (ON DELETE NO ACTION) while a transaction uses it.
const remove = (id) => prisma.category.delete({ where: { id } });

module.exports = { listVisible, findVisible, findOwned, findByIds, create, update, remove };
