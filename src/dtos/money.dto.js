// DTO: the JSON shape of categories and transactions.
const { num, day } = require('./format');

const category = (row) => ({
    id: row.id,
    name: row.name,
    type: row.type,
    builtIn: row.userId === null,
});

const transaction = (row) => ({
    id: row.id,
    farmId: row.farmId,
    type: row.type,
    amount: num(row.amount),
    currency: row.currency,
    occurredOn: day(row.occurredOn),
    category: row.category && category(row.category),
    planting: row.planting
        ? { id: row.planting.id, cropNameEn: row.planting.crop.nameEn, cropNameKm: row.planting.crop.nameKm }
        : null,
    animal: row.animal ? { id: row.animal.id, species: row.animal.species, tag: row.animal.tag } : null,
    note: row.note,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

const transactionPage = ({ items, nextCursor }) => ({
    data: items.map(transaction),
    nextCursor,
});

module.exports = { category, transaction, transactionPage };
