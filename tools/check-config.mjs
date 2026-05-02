import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const jsonPath = new URL("../apps/h5-prototype/assessment.config.json", import.meta.url);
const jsPath = new URL("../apps/h5-prototype/assessment.config.js", import.meta.url);

const jsonConfig = JSON.parse(await readFile(jsonPath, "utf8"));
const sandbox = { window: {} };

vm.runInNewContext(await readFile(jsPath, "utf8"), sandbox, {
  filename: "assessment.config.js",
});

const jsConfig = JSON.parse(JSON.stringify(sandbox.window.assessmentConfig));

assert.deepStrictEqual(
  jsConfig,
  jsonConfig,
  "assessment.config.js must stay in sync with assessment.config.json",
);

assert.equal(typeof jsonConfig.id, "string", "config.id is required");
assert.ok(Array.isArray(jsonConfig.questions), "config.questions must be an array");
assert.ok(jsonConfig.questions.length > 0, "config.questions cannot be empty");
assert.equal(
  typeof jsonConfig.roadmapNodes,
  "object",
  "config.roadmapNodes must be an object",
);

for (const [questionIndex, question] of jsonConfig.questions.entries()) {
  assert.equal(
    typeof question.category,
    "string",
    `question ${questionIndex} category is required`,
  );
  assert.equal(typeof question.title, "string", `question ${questionIndex} title is required`);
  assert.ok(
    Array.isArray(question.options) && question.options.length >= 2,
    `question ${questionIndex} must have at least two options`,
  );

  for (const [optionIndex, option] of question.options.entries()) {
    assert.equal(
      typeof option.label,
      "string",
      `question ${questionIndex} option ${optionIndex} label is required`,
    );
    assert.ok(
      Number.isInteger(option.value) && option.value >= 0 && option.value <= 100,
      `question ${questionIndex} option ${optionIndex} value must be an integer from 0 to 100`,
    );
  }
}

console.log("Assessment config contract check passed.");
