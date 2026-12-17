import test from "node:test";
import assert from "node:assert/strict";

/**
 * private* <-> public dual-write guard.
 *
 * `src/server/data/private*.ts` is the authoritative (answer-bearing / instructor-only) source;
 * `src/data/*` is the learner-safe public projection that is still hand-maintained. Until a real
 * codegen exists, this test fails CI whenever the two sides drift in *shape* (module ids / question ids),
 * which is the most common dual-write mistake. Content-level drift (copy edits) is intentionally allowed.
 *
 *   private                              public
 *   privateQuizBank.MODULE_QUIZZES       moduleQuizzes.MODULE_QUIZZES
 *   privateTeachingPackages.*            moduleTeachingPackages.*
 *   privateCourseUnits.COURSE_MODULE_RECORDS  courseUnitsModel.COURSE_MODULE_RECORDS
 *
 * When this test fails: update BOTH files (private first), then re-run `npm test`.
 */

test("private/public quiz banks expose the same modules and question ids", async () => {
  const priv = await import("../src/server/data/privateQuizBank.ts");
  const pub = await import("../src/data/moduleQuizzes.ts");
  const privIds = Object.keys(priv.MODULE_QUIZZES).sort();
  const pubIds = Object.keys(pub.MODULE_QUIZZES).sort();
  assert.deepEqual(pubIds, privIds, "quiz module ids drifted between private and public");
  for (const moduleId of privIds) {
    const a = priv.MODULE_QUIZZES[moduleId].questions.map((q: { id: string }) => q.id);
    const b = pub.MODULE_QUIZZES[moduleId].questions.map((q: { id: string }) => q.id);
    assert.deepEqual(b, a, `quiz question ids drifted for ${moduleId}`);
  }
});

test("public quiz bank never ships answers", async () => {
  const pub = await import("../src/data/moduleQuizzes.ts");
  const serialized = JSON.stringify(pub.MODULE_QUIZZES);
  assert.ok(!/"correctIndex"/.test(serialized));
  assert.ok(!/"explanation"/.test(serialized));
});

test("private/public teaching packages expose the same module ids", async () => {
  const priv = await import("../src/server/data/privateTeachingPackages.ts");
  const pub = await import("../src/data/moduleTeachingPackages.ts");
  assert.deepEqual(
    Object.keys(pub.MODULE_TEACHING_PACKAGES).sort(),
    Object.keys(priv.MODULE_TEACHING_PACKAGES).sort()
  );
});

test("private/public course unit records expose the same module ids", async () => {
  const priv = await import("../src/server/data/privateCourseUnits.ts");
  const pub = await import("../src/data/courseUnitsModel.ts");
  const ids = (rows: Array<{ id?: string; moduleId?: string }>) =>
    rows.map((r) => r.id ?? r.moduleId).sort();
  assert.deepEqual(ids(pub.COURSE_MODULE_RECORDS as never), ids(priv.COURSE_MODULE_RECORDS as never));
});
