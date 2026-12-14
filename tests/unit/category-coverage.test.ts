import { describe, it, expect } from "vitest";
import {
  INITIAL_CATEGORIES,
  INITIAL_SUBJECTS,
  INITIAL_QUIZZES,
  INITIAL_QUESTIONS,
} from "../../src/lib/db/seed-data";
import { db } from "../../src/lib/db";

describe("Exam Category Coverage", () => {
  it("should have subjects, published quizzes, and approved questions for every exam category", () => {
    for (const cat of INITIAL_CATEGORIES) {
      const subjects = INITIAL_SUBJECTS.filter((s) => s.category_id === cat.id);
      const quizzes = INITIAL_QUIZZES.filter((q) => q.category_id === cat.id && q.is_published);
      const questions = INITIAL_QUESTIONS.filter(
        (q) => q.category_id === cat.id && q.review_status === "approved" && q.is_published
      );

      expect(subjects.length, `Category ${cat.name} missing subjects`).toBeGreaterThan(0);
      expect(quizzes.length, `Category ${cat.name} missing published quizzes`).toBeGreaterThan(0);
      expect(questions.length, `Category ${cat.name} missing approved questions`).toBeGreaterThan(0);
    }
  });

  it("should have at least one approved question with 4 options and 1 correct answer for every quiz", () => {
    for (const quiz of INITIAL_QUIZZES) {
      const questions = INITIAL_QUESTIONS.filter(
        (q) => q.quiz_id === quiz.id && q.review_status === "approved" && q.is_published
      );
      expect(questions.length, `Quiz ${quiz.title} has no questions`).toBeGreaterThan(0);

      for (const q of questions) {
        expect(q.options?.length).toBe(4);
        const correctCount = q.options?.filter((o) => o.is_correct).length ?? 0;
        expect(correctCount).toBe(1);
      }
    }
  });

  it("should sync and return non-zero subjects, quizzes, and questions from DatabaseStore for all 8 categories", async () => {
    const categories = await db.getCategories();
    expect(categories.length).toBeGreaterThanOrEqual(8);

    for (const cat of categories) {
      expect(cat.subjects_count, `${cat.name} subjects_count`).toBeGreaterThan(0);
      expect(cat.quizzes_count, `${cat.name} quizzes_count`).toBeGreaterThan(0);
      expect(cat.questions_count, `${cat.name} questions_count`).toBeGreaterThan(0);

      const qs = await db.getQuestions({
        categoryId: cat.id,
        reviewStatus: "approved",
        isPublished: true,
      });
      expect(qs.length, `${cat.name} live questions`).toBeGreaterThan(0);
      for (const q of qs) {
        expect(q.options?.length).toBeGreaterThanOrEqual(4);
      }
    }
  });
});
