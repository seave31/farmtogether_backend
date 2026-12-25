// Repository: the only place that queries the votes table.
// `target` is 'questionId' or 'answerId': a vote is on exactly one of them.
const prisma = require('../db');

// value 0 takes the vote back; 1 or -1 sets it (one vote per user per post).
function setVote(userId, target, targetId, value) {
    if (value === 0) {
        return prisma.vote.deleteMany({ where: { userId, [target]: targetId } });
    }
    return prisma.vote.upsert({
        where: { [`userId_${target}`]: { userId, [target]: targetId } },
        create: { userId, [target]: targetId, value },
        update: { value },
    });
}

// { [targetId]: sum of votes } for the given posts.
async function scores(target, ids) {
    if (ids.length === 0) return {};
    const groups = await prisma.vote.groupBy({
        by: [target],
        where: { [target]: { in: ids } },
        _sum: { value: true },
    });
    return Object.fromEntries(groups.map((g) => [g[target], g._sum.value ?? 0]));
}

// { [targetId]: 1 or -1 } for this user's votes on the given posts.
async function votesBy(userId, target, ids) {
    if (ids.length === 0) return {};
    const votes = await prisma.vote.findMany({ where: { userId, [target]: { in: ids } } });
    return Object.fromEntries(votes.map((vote) => [vote[target], vote.value]));
}

module.exports = { setVote, scores, votesBy };
