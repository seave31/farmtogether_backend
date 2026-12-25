// Repository: the only place that queries the tags table.
const prisma = require('../db');

// Most used first, for suggestions while typing.
const listPopular = (q) =>
    prisma.tag.findMany({
        where: q ? { name: { startsWith: q } } : {},
        include: { _count: { select: { questions: true } } },
        orderBy: [{ questions: { _count: 'desc' } }, { name: 'asc' }],
        take: 50,
    });

module.exports = { listPopular };
