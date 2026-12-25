// DTO: the JSON shape of farms and plots.
const { num } = require('./format');

const farm = (row) => ({
    id: row.id,
    name: row.name,
    province: row.province,
    areaHa: num(row.areaHa),
    latitude: num(row.latitude),
    longitude: num(row.longitude),
    plotCount: row._count?.plots ?? 0,
    animalCount: row._count?.animals ?? 0,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

const plot = (row) => ({
    id: row.id,
    farmId: row.farmId,
    name: row.name,
    areaHa: num(row.areaHa),
    soilType: row.soilType,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

module.exports = { farm, plot };
