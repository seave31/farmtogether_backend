// Repository: the only place that queries the crops table (the shared crop list).
const prisma = require('../db');

function list({ q, category }) {
    return prisma.crop.findMany({
        where: {
            ...(category && { category }),
            ...(q && {
                OR: [
                    { nameEn: { contains: q, mode: 'insensitive' } },
                    { nameKm: { contains: q } },
                ],
            }),
        },
        orderBy: { nameEn: 'asc' },
    });
}

const findById = (id) => prisma.crop.findUnique({ where: { id } });

const create = (data) => prisma.crop.create({ data });

const update = (id, data) => prisma.crop.update({ where: { id }, data });

// Refused by the database (ON DELETE NO ACTION) while a planting uses it.
const remove = (id) => prisma.crop.delete({ where: { id } });

module.exports = { list, findById, create, update, remove };
