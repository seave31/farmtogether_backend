const { z, id, text, imageUrls, paging } = require('./common');

// "Rice", " rice " and "RICE" are one tag; repeats are dropped.
const tags = z.array(z.string().trim().toLowerCase().min(1).max(30)).max(5)
    .transform((names) => [...new Set(names)]);

const question = z.strictObject({
    title: z.string().trim().min(5).max(200),
    body: text(5000),
    tags,
    images: imageUrls,
    status: z.enum(['open', 'closed']),
});

const answer = z.strictObject({ body: text(5000), images: imageUrls });

module.exports = {
    listQuestionsQuery: z.strictObject({
        ...paging,
        q: z.string().trim().max(100).optional(),
        tag: z.string().trim().toLowerCase().max(30).optional(),
        authorId: id.optional(),
        status: z.enum(['open', 'closed']).optional(),
    }),
    createQuestionSchema: question.omit({ status: true }).partial().required({ title: true, body: true }),
    updateQuestionSchema: question.partial(),
    createAnswerSchema: answer.partial().required({ body: true }),
    updateAnswerSchema: answer.partial(),
    commentSchema: z.strictObject({ body: text(1000) }),
    // 1 = up, -1 = down, 0 = take the vote back.
    voteSchema: z.strictObject({ value: z.union([z.literal(1), z.literal(-1), z.literal(0)]) }),
    listTagsQuery: z.strictObject({ q: z.string().trim().toLowerCase().max(30).optional() }),
};
