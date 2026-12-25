// DTO: the JSON shape of questions, answers, comments and tags.

// Posts by a deleted account stay, without saying who wrote them.
const author = (row) =>
    row.status === 'deleted'
        ? { id: null, fullName: 'Deleted user', avatarUrl: null }
        : { id: row.id, fullName: row.fullName, avatarUrl: row.avatarUrl };

const comment = (row) => ({
    id: row.id,
    answerId: row.answerId,
    body: row.body,
    author: author(row.author),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

const answer = (row) => ({
    id: row.id,
    questionId: row.questionId,
    body: row.body,
    isAccepted: row.isAccepted,
    author: author(row.author),
    images: row.images.map((image) => image.url),
    score: row.score,
    myVote: row.myVote,
    comments: row.comments.map(comment),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

// One row of the question list: the body is cut short.
const questionSummary = (row) => ({
    id: row.id,
    title: row.title,
    excerpt: row.body.length > 200 ? `${row.body.slice(0, 200)}…` : row.body,
    status: row.status,
    author: author(row.author),
    tags: row.tags.map((link) => link.tag.name),
    answerCount: row._count.answers,
    hasAcceptedAnswer: row.answers.length > 0,
    score: row.score,
    createdAt: row.createdAt,
});

const questionPage = ({ items, nextCursor }) => ({ data: items.map(questionSummary), nextCursor });

const questionDetail = (row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    status: row.status,
    author: author(row.author),
    tags: row.tags.map((link) => link.tag.name),
    images: row.images.map((image) => image.url),
    score: row.score,
    myVote: row.myVote,
    answers: row.answers.map(answer),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

const tag = (row) => ({ name: row.name, questionCount: row._count.questions });

module.exports = { questionPage, questionDetail, answer, comment, tag };
