// Routes: map each URL to its middleware and controller. No logic here.
// Mounted under /api/v1 after requireAuth.
const express = require('express');
const c = require('../controllers/community.controller');
const { validate } = require('../middleware/validate');
const { uuidParams } = require('../middleware/params');
const v = require('../validators/community.validator');

const router = express.Router();
uuidParams(router, 'questionId', 'answerId', 'commentId');

router.get('/questions', validate(v.listQuestionsQuery, 'query'), c.listQuestions);
router.post('/questions', validate(v.createQuestionSchema), c.createQuestion);
router.get('/questions/:questionId', c.getQuestion);
router.patch('/questions/:questionId', validate(v.updateQuestionSchema), c.updateQuestion);
router.delete('/questions/:questionId', c.deleteQuestion);
router.put('/questions/:questionId/vote', validate(v.voteSchema), c.voteQuestion);

router.post('/questions/:questionId/answers', validate(v.createAnswerSchema), c.createAnswer);
router.patch('/answers/:answerId', validate(v.updateAnswerSchema), c.updateAnswer);
router.delete('/answers/:answerId', c.deleteAnswer);
router.post('/answers/:answerId/accept', c.acceptAnswer);
router.delete('/answers/:answerId/accept', c.unacceptAnswer);
router.put('/answers/:answerId/vote', validate(v.voteSchema), c.voteAnswer);

router.post('/answers/:answerId/comments', validate(v.commentSchema), c.createComment);
router.patch('/comments/:commentId', validate(v.commentSchema), c.updateComment);
router.delete('/comments/:commentId', c.deleteComment);

router.get('/tags', validate(v.listTagsQuery, 'query'), c.listTags);

module.exports = router;
