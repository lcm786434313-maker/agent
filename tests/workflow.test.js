import test from "node:test";
import assert from "node:assert/strict";
import { analyzeInput } from "../src/analyzer.js";
import { runContentWorkflow } from "../src/workflow.js";

test("analyzes debug logs and extracts useful signals", () => {
  const diagnosis = analyzeInput(`
    Module not found: Error: Can't resolve 'vite'
    npm ERR! ERESOLVE unable to resolve dependency tree
    React Vite Node.js
  `);

  assert.equal(diagnosis.sourceType, "debug_log");
  assert.ok(diagnosis.techKeywords.includes("React"));
  assert.ok(diagnosis.symptoms.length > 0);
});

test("runs the offline workflow and returns three platform outputs", async () => {
  const result = await runContentWorkflow(`
    ERROR: permission denied while opening Docker socket
    Docker Node.js CLI
  `);

  assert.equal(result.meta.provider, "offline");
  assert.ok(result.outputs.csdn.content.includes("解决步骤"));
  assert.ok(result.outputs.juejin.content.includes("工程化解决方案"));
  assert.ok(result.outputs.xiaohongshu.content.includes("分镜脚本"));
  assert.ok(result.qualityChecks.every((check) => check.ok));
});

test("renders README inputs as project onboarding content instead of error content", async () => {
  const result = await runContentWorkflow(`
    # Repo Lens
    Repo Lens scans a GitHub repository and creates an architecture summary.
    ## Installation
    npm install -g repo-lens
    ## Usage
    repo-lens ./my-project
  `);

  assert.equal(result.diagnosis.sourceType, "readme");
  assert.ok(result.outputs.csdn.content.includes("项目上手指南"));
  assert.ok(result.outputs.xiaohongshu.content.includes("提效工具"));
  assert.ok(!result.outputs.xiaohongshu.content.includes("报错别慌"));
});
