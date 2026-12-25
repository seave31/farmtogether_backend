// Repository: the only place that queries the comments table.
const prisma = require('../db');

const withAuthor = { author: { select: { id: true, fullName: true, avatarUrl: true, status: true } } };

const findById = (id) => prisma.comment.findUnique({ where: { id } });

const create = (data) => prisma.comment.create({ data, include: withAuthor });

const update = (id, data) => prisma.comment.update({ where: { id }, data, include: withAuthor });

const remove = (id) => prisma.comment.delete({ where: { id } });

module.exports = { findById, create, update, remove };
