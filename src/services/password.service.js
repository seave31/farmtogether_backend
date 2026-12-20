const bcrypt = require('bcryptjs');

const ROUNDS = 12;

// Compared against when there is no user, so "unknown phone" and
// "wrong password" take equally long.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', ROUNDS);

const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

// Returns false when `hash` is missing, after spending the same time.
async function verifyPassword(password, hash) {
    const ok = await bcrypt.compare(password, hash ?? DUMMY_HASH);
    return ok && Boolean(hash);
}

module.exports = { hashPassword, verifyPassword };
