require('dotenv').config({ quiet: true });

const { DATABASE_URL, JWT_SECRET, PORT } = process.env;

if (!DATABASE_URL) throw new Error('DATABASE_URL is missing. Copy .env.example to .env.');
if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters. See .env.example.');
}

module.exports = {
    jwtSecret: JWT_SECRET,
    port: Number(PORT) || 3000,
    accessTokenSeconds: 15 * 60,
    refreshTokenDays: 30,
};
