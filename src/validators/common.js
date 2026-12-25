const { z } = require('zod');

// "2026-12-20" becomes a Date at midnight UTC, which Prisma stores as that day.
const date = z.iso.date().transform((value) => new Date(`${value}T00:00:00.000Z`));

const id = z.uuid();

// Up to 2 decimal places, rounded.
const positiveDecimal = (max) =>
    z.number().positive().max(max).transform((value) => Math.round(value * 100) / 100);

const text = (max) => z.string().trim().min(1).max(max);

// Optional text: an empty string is saved as null.
const optionalText = (max) =>
    z.string().trim().max(max).nullable().transform((value) => value || null);

const imageUrls = z.array(z.url({ protocol: /^https?$/ }).max(500)).max(4);

// Query string for lists that page.
const paging = {
    limit: z.coerce.number().int().min(1).max(100).default(20),
    cursor: id.optional(),
};

module.exports = { z, date, id, positiveDecimal, text, optionalText, imageUrls, paging };
