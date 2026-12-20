const prisma = require('../db');

// Runs `work(tx)` in one database transaction. Pass `tx` to repository functions.
const withTransaction = (work) => prisma.$transaction(work);

module.exports = { withTransaction };
