const test = require('node:test');
const assert = require('node:assert/strict');
const { findQualityIssues, readLibrary } = require('../prompt-library/build.js');

const base = { description: '用途', content: `請整理 [內容|請先向我要]。${'說明'.repeat(60)}` };

test('official library passes the quality gate', () => {
  assert.ok(readLibrary().prompts.length > 0);
});

test('quality gate accepts a repeated field when one occurrence has a default', () => {
  assert.deepEqual(findQualityIssues({ ...base, content: `${base.content} 再看一次 [內容]` }), []);
});

test('quality gate rejects fields that cannot be used as they are', () => {
  assert.equal(findQualityIssues({ ...base, content: `${base.content}[主題]` }).length, 1);
  assert.equal(findQualityIssues({ ...base, content: `${base.content}[主題|例如 咖啡]` }).length, 1);
  assert.equal(findQualityIssues({ ...base, content: `${base.content}[主題|咖啡|茶]` }).length, 1);
});
