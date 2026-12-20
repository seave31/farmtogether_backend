// Repository: the only place that queries the users table.
// Every function takes an optional `db`, so a service can pass a transaction.
const prisma = require('../db');

const withInterests = { include: { interests: true } };

const findById = (id, db = prisma) =>
    db.user.findUnique({ where: { id }, ...withInterests });

const findByPhone = (phone, db = prisma) =>
    db.user.findUnique({ where: { phone }, ...withInterests });

const create = (data, db = prisma) =>
    db.user.create({ data, ...withInterests });

// Only the fields given are changed. `interests`, when given, replaces the whole list.
const updateProfile = (id, { interests, ...profile }, db = prisma) =>
    db.user.update({
        where: { id },
        data: {
            ...profile,
            ...(interests && {
                interests: {
                    deleteMany: {},
                    createMany: { data: interests, skipDuplicates: true },
                },
            }),
        },
        ...withInterests,
    });

const updatePasswordHash = (id, passwordHash, db = prisma) =>
    db.user.update({ where: { id }, data: { passwordHash } });

// Soft delete: the row stays, so future farm records and posts remain valid.
const markDeleted = (id, db = prisma) =>
    db.user.update({ where: { id }, data: { status: 'deleted' } });

module.exports = { findById, findByPhone, create, updateProfile, updatePasswordHash, markDeleted };
