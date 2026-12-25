-- A vote or an image belongs to exactly one question or one answer.
ALTER TABLE "votes" ADD CONSTRAINT "votes_one_target"
    CHECK (("question_id" IS NULL) <> ("answer_id" IS NULL));
ALTER TABLE "votes" ADD CONSTRAINT "votes_value"
    CHECK ("value" IN (-1, 1));
ALTER TABLE "post_images" ADD CONSTRAINT "post_images_one_target"
    CHECK (("question_id" IS NULL) <> ("answer_id" IS NULL));

-- Amounts and counts are never negative.
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_amount_positive" CHECK ("amount" > 0);
ALTER TABLE "animals" ADD CONSTRAINT "animals_quantity_positive" CHECK ("quantity" > 0);

-- Only one accepted answer per question.
CREATE UNIQUE INDEX "answers_one_accepted" ON "answers" ("question_id") WHERE "is_accepted";
