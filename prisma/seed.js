// Fills the built-in data: money categories and the shared crop list.
// Safe to run again: existing rows are left as they are.
// Run with: npm run db:seed
require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const categories = {
    expense: [
        'Seeds', 'Fertilizer', 'Pesticide', 'Animal feed', 'Veterinary', 'Labor',
        'Equipment', 'Fuel', 'Water and irrigation', 'Transport', 'Other expense',
    ],
    income: ['Crop sales', 'Livestock sales', 'Eggs and milk', 'Other income'],
};

// growDays is null for crops that keep producing for years.
const crops = [
    { nameEn: 'Rice', nameKm: 'ស្រូវ', category: 'rice', growDays: 120 },
    { nameEn: 'Corn', nameKm: 'ពោត', category: 'other', growDays: 100 },
    { nameEn: 'Cassava', nameKm: 'ដំឡូងមី', category: 'other', growDays: 270 },
    { nameEn: 'Mung bean', nameKm: 'សណ្ដែកបាយ', category: 'other', growDays: 70 },
    { nameEn: 'Cucumber', nameKm: 'ត្រសក់', category: 'vegetable', growDays: 50 },
    { nameEn: 'Morning glory', nameKm: 'ត្រកួន', category: 'vegetable', growDays: 30 },
    { nameEn: 'Long bean', nameKm: 'សណ្ដែកកួ', category: 'vegetable', growDays: 60 },
    { nameEn: 'Tomato', nameKm: 'ប៉េងប៉ោះ', category: 'vegetable', growDays: 80 },
    { nameEn: 'Chili', nameKm: 'ម្ទេស', category: 'vegetable', growDays: 90 },
    { nameEn: 'Mango', nameKm: 'ស្វាយ', category: 'fruit', growDays: null },
    { nameEn: 'Banana', nameKm: 'ចេក', category: 'fruit', growDays: 365 },
    { nameEn: 'Black pepper', nameKm: 'ម្រេច', category: 'other', growDays: null },
    { nameEn: 'Cashew', nameKm: 'ស្វាយចន្ទី', category: 'other', growDays: null },
];

async function main() {
    for (const [type, names] of Object.entries(categories)) {
        for (const name of names) {
            const exists = await prisma.category.findFirst({ where: { userId: null, name, type } });
            if (!exists) await prisma.category.create({ data: { name, type } });
        }
    }
    for (const crop of crops) {
        await prisma.crop.upsert({ where: { nameEn: crop.nameEn }, create: crop, update: {} });
    }
    console.log(`Seeded ${categories.expense.length + categories.income.length} categories and ${crops.length} crops.`);
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
