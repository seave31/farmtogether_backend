// Controller: reads the request, calls the service, sends the response.
const communityService = require('../services/community.service');
const communityDto = require('../dtos/community.dto');

module.exports = {
    // Questions
    async listQuestions(req, res) {
        const page = await communityService.listQuestions(req.query);
        res.json(communityDto.questionPage(page));
    },
    async getQuestion(req, res) {
        const question = await communityService.getQuestion(req.user.id, req.params.questionId);
        res.json({ data: communityDto.questionDetail(question) });
    },
    async createQuestion(req, res) {
        const question = await communityService.createQuestion(req.user, req.body);
        res.status(201).json({ data: communityDto.questionDetail(question) });
    },
    async updateQuestion(req, res) {
        const question = await communityService.updateQuestion(req.user, req.params.questionId, req.body);
        res.json({ data: communityDto.questionDetail(question) });
    },
    async deleteQuestion(req, res) {
        await communityService.deleteQuestion(req.user, req.params.questionId);
        res.status(204).end();
    },
    async voteQuestion(req, res) {
        const result = await communityService.voteQuestion(req.user, req.params.questionId, req.body.value);
        res.json({ data: result });
    },

    // Answers
    async createAnswer(req, res) {
        const answer = await communityService.createAnswer(req.user, req.params.questionId, req.body);
        res.status(201).json({ data: communityDto.answer(answer) });
    },
    async updateAnswer(req, res) {
        const answer = await communityService.updateAnswer(req.user, req.params.answerId, req.body);
        res.json({ data: communityDto.answer(answer) });
    },
    async deleteAnswer(req, res) {
        await communityService.deleteAnswer(req.user, req.params.answerId);
        res.status(204).end();
    },
    async acceptAnswer(req, res) {
        const answer = await communityService.acceptAnswer(req.user, req.params.answerId);
        res.json({ data: communityDto.answer(answer) });
    },
    async unacceptAnswer(req, res) {
        const answer = await communityService.unacceptAnswer(req.user, req.params.answerId);
        res.json({ data: communityDto.answer(answer) });
    },
    async voteAnswer(req, res) {
        const result = await communityService.voteAnswer(req.user, req.params.answerId, req.body.value);
        res.json({ data: result });
    },

    // Comments
    async createComment(req, res) {
        const comment = await communityService.createComment(req.user, req.params.answerId, req.body);
        res.status(201).json({ data: communityDto.comment(comment) });
    },
    async updateComment(req, res) {
        const comment = await communityService.updateComment(req.user, req.params.commentId, req.body);
        res.json({ data: communityDto.comment(comment) });
    },
    async deleteComment(req, res) {
        await communityService.deleteComment(req.user, req.params.commentId);
        res.status(204).end();
    },

    // Tags
    async listTags(req, res) {
        const tags = await communityService.listTags(req.query.q);
        res.json({ data: tags.map(communityDto.tag) });
    },
};
