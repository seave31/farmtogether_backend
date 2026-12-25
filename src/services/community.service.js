// Service: the Q&A community. Anyone logged in reads and posts; authors edit
// their own posts; authors and admins delete them.
const { ApiError, notFound, forbidden } = require('../errors');
const questionRepository = require('../repositories/question.repository');
const answerRepository = require('../repositories/answer.repository');
const commentRepository = require('../repositories/comment.repository');
const voteRepository = require('../repositories/vote.repository');
const tagRepository = require('../repositories/tag.repository');

const isAdmin = (user) => user.role === 'admin';

function mustBeAuthor(user, post) {
    if (post.authorId !== user.id) throw forbidden('Only the author can do this');
}

function mustBeAuthorOrAdmin(user, post) {
    if (post.authorId !== user.id && !isAdmin(user)) throw forbidden('Only the author or an admin can do this');
}

async function requireQuestion(questionId) {
    const question = await questionRepository.findById(questionId);
    if (!question) throw notFound('Question');
    return question;
}

async function requireAnswer(answerId) {
    const answer = await answerRepository.findById(answerId);
    if (!answer) throw notFound('Answer');
    return answer;
}

async function requireComment(commentId) {
    const comment = await commentRepository.findById(commentId);
    if (!comment) throw notFound('Comment');
    return comment;
}

// ---------- Questions ----------

async function listQuestions({ limit, cursor, ...filters }) {
    const page = await questionRepository.list(filters, { limit, cursor });
    const scores = await voteRepository.scores('questionId', page.items.map((q) => q.id));
    return {
        items: page.items.map((q) => ({ ...q, score: scores[q.id] ?? 0 })),
        nextCursor: page.nextCursor,
    };
}

// The question with its answers (accepted first, then highest score), comments,
// scores and the viewer's own votes.
async function getQuestion(userId, questionId) {
    const question = await questionRepository.findDetail(questionId);
    if (!question) throw notFound('Question');
    const answerIds = question.answers.map((a) => a.id);
    const [questionScores, myQuestionVotes, answerScores, myAnswerVotes] = await Promise.all([
        voteRepository.scores('questionId', [question.id]),
        voteRepository.votesBy(userId, 'questionId', [question.id]),
        voteRepository.scores('answerId', answerIds),
        voteRepository.votesBy(userId, 'answerId', answerIds),
    ]);
    const answers = question.answers
        .map((a) => ({ ...a, score: answerScores[a.id] ?? 0, myVote: myAnswerVotes[a.id] ?? 0 }))
        .sort((a, b) => (b.isAccepted - a.isAccepted) || (b.score - a.score) || (a.createdAt - b.createdAt));
    return {
        ...question,
        score: questionScores[question.id] ?? 0,
        myVote: myQuestionVotes[question.id] ?? 0,
        answers,
    };
}

async function createQuestion(user, data) {
    const question = await questionRepository.create({ ...data, authorId: user.id });
    return getQuestion(user.id, question.id);
}

async function updateQuestion(user, questionId, changes) {
    mustBeAuthor(user, await requireQuestion(questionId));
    await questionRepository.update(questionId, changes);
    return getQuestion(user.id, questionId);
}

async function deleteQuestion(user, questionId) {
    mustBeAuthorOrAdmin(user, await requireQuestion(questionId));
    await questionRepository.remove(questionId);
}

// ---------- Answers ----------

const freshAnswer = (answer) => ({ ...answer, score: 0, myVote: 0 });

async function createAnswer(user, questionId, data) {
    const question = await requireQuestion(questionId);
    if (question.status === 'closed') {
        throw new ApiError(409, 'QUESTION_CLOSED', 'This question is closed');
    }
    return freshAnswer(await answerRepository.create({ ...data, questionId, authorId: user.id }));
}

async function updateAnswer(user, answerId, changes) {
    mustBeAuthor(user, await requireAnswer(answerId));
    return withScore(user.id, await answerRepository.update(answerId, changes));
}

async function deleteAnswer(user, answerId) {
    mustBeAuthorOrAdmin(user, await requireAnswer(answerId));
    await answerRepository.remove(answerId);
}

// Only the person who asked picks the best answer.
async function acceptAnswer(user, answerId) {
    const answer = await requireAnswer(answerId);
    if (answer.question.authorId !== user.id) throw forbidden('Only the person who asked can accept an answer');
    return withScore(user.id, await answerRepository.accept(answerId, answer.questionId));
}

async function unacceptAnswer(user, answerId) {
    const answer = await requireAnswer(answerId);
    if (answer.question.authorId !== user.id) throw forbidden('Only the person who asked can accept an answer');
    return withScore(user.id, await answerRepository.unaccept(answerId));
}

async function withScore(userId, answer) {
    const [scores, mine] = await Promise.all([
        voteRepository.scores('answerId', [answer.id]),
        voteRepository.votesBy(userId, 'answerId', [answer.id]),
    ]);
    return { ...answer, score: scores[answer.id] ?? 0, myVote: mine[answer.id] ?? 0 };
}

// ---------- Comments ----------

async function createComment(user, answerId, data) {
    await requireAnswer(answerId);
    return commentRepository.create({ ...data, answerId, authorId: user.id });
}

async function updateComment(user, commentId, changes) {
    mustBeAuthor(user, await requireComment(commentId));
    return commentRepository.update(commentId, changes);
}

async function deleteComment(user, commentId) {
    mustBeAuthorOrAdmin(user, await requireComment(commentId));
    await commentRepository.remove(commentId);
}

// ---------- Votes ----------

// Nobody votes on their own post. Returns the new score and the user's vote.
async function vote(user, target, post, value) {
    if (post.authorId === user.id) throw forbidden('You cannot vote on your own post');
    await voteRepository.setVote(user.id, target, post.id, value);
    const scores = await voteRepository.scores(target, [post.id]);
    return { score: scores[post.id] ?? 0, myVote: value };
}

async function voteQuestion(user, questionId, value) {
    return vote(user, 'questionId', await requireQuestion(questionId), value);
}

async function voteAnswer(user, answerId, value) {
    return vote(user, 'answerId', await requireAnswer(answerId), value);
}

// ---------- Tags ----------

const listTags = (q) => tagRepository.listPopular(q);

module.exports = {
    listQuestions,
    getQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    createAnswer,
    updateAnswer,
    deleteAnswer,
    acceptAnswer,
    unacceptAnswer,
    createComment,
    updateComment,
    deleteComment,
    voteQuestion,
    voteAnswer,
    listTags,
};
