// Prisma returns decimals as Decimal objects; the app gets plain numbers.
const num = (value) => (value == null ? null : Number(value));

// Date-only columns go out as "YYYY-MM-DD".
const day = (value) => (value ? value.toISOString().slice(0, 10) : null);

module.exports = { num, day };
