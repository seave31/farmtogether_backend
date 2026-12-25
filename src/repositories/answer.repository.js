// Repository: the only place that queries answers (with their images).
const prisma = require('../db');
const { withTransaction } = require('./transaction');

const author = { select: { id: true, fullName: true, avatarUrl: true, status: true } };

const fullInclude = {
    author,
    images: { orderBy: { position: 'asc' } },
    comments: { orderBy: { createdAt: 'asc' }, include: { author } },
};

const imageRows = (urls) => urls.map((url, position) => ({ url, position }));

// With the question's author and status, which the rules need.
const findById = (id) =>
    prisma.answer.findUnique({
        where: { id },
        include: { question: { select: { id: true, authorId: true, status: true } } },
    });

const create = ({ images = [], ...data }) =>
    prisma.answer.create({ data: { ...data, images: { create: imageRows(images) } }, include: fullInclude });

// `images`, when given, replaces the whole list.
const update = (id, { images, ...data }) =>
    prisma.answer.update({
        where: { id },
        data: { ...data, ...(images && { images: { deleteMany: {}, create: imageRows(images) } }) },
        include: fullInclude,
    });

const remove = (id) => prisma.answer.delete({ where: { id } });

// One accepted answer per question: the old one is unmarked first
// (a unique index in the database enforces this too).
const accept = (id, questionId) =>
    withTransaction(async (tx) => {
        await tx.answer.updateMany({ where: { questionId, isAccepted: true }, data: { isAccepted: false } });
        return tx.answer.update({ where: { id }, data: { isAccepted: true }, include: fullInclude });
    });

const unaccept = (id) =>
    prisma.answer.update({ where: { id }, data: { isAccepted: false }, include: fullInclude });

module.exports = { findById, create, update, remove, accept, unaccept };
