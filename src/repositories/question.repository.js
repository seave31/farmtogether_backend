// Repository: the only place that queries questions (with their tags and images).
const prisma = require('../db');
const { paginate } = require('./paginate');

const author = { select: { id: true, fullName: true, avatarUrl: true, status: true } };
const images = { orderBy: { position: 'asc' } };

const listInclude = {
    author,
    tags: { include: { tag: true } },
    _count: { select: { answers: true } },
    answers: { where: { isAccepted: true }, select: { id: true } },
};

const detailInclude = {
    author,
    tags: { include: { tag: true } },
    images,
    answers: {
        orderBy: { createdAt: 'asc' },
        include: {
            author,
            images,
            comments: { orderBy: { createdAt: 'asc' }, include: { author } },
        },
    },
};

// Each tag is created the first time someone uses it.
const tagLinks = (names) =>
    names.map((name) => ({ tag: { connectOrCreate: { where: { name }, create: { name } } } }));

const imageRows = (urls) => urls.map((url, position) => ({ url, position }));

function list({ q, tag, authorId, status }, { limit, cursor }) {
    return paginate(prisma.question, {
        where: {
            ...(authorId && { authorId }),
            ...(status && { status }),
            ...(tag && { tags: { some: { tag: { name: tag } } } }),
            ...(q && {
                OR: [
                    { title: { contains: q, mode: 'insensitive' } },
                    { body: { contains: q, mode: 'insensitive' } },
                ],
            }),
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        include: listInclude,
        limit,
        cursor,
    });
}

const findById = (id) => prisma.question.findUnique({ where: { id } });

const findDetail = (id) => prisma.question.findUnique({ where: { id }, include: detailInclude });

const create = ({ tags = [], images: urls = [], ...data }) =>
    prisma.question.create({
        data: { ...data, tags: { create: tagLinks(tags) }, images: { create: imageRows(urls) } },
    });

// `tags` and `images`, when given, replace the whole list.
const update = (id, { tags, images: urls, ...data }) =>
    prisma.question.update({
        where: { id },
        data: {
            ...data,
            ...(tags && { tags: { deleteMany: {}, create: tagLinks(tags) } }),
            ...(urls && { images: { deleteMany: {}, create: imageRows(urls) } }),
        },
    });

// Answers, comments, votes, tags links and images go with it (ON DELETE CASCADE).
const remove = (id) => prisma.question.delete({ where: { id } });

module.exports = { list, findById, findDetail, create, update, remove };
