import { test } from "node:test";
import assert from "node:assert/strict";
import { findSkill, loadRegistry, searchRegistry } from "../src/registry.js";

test("loadRegistry loads the bundled registry", async () => {
  const registry = await loadRegistry();
  assert.ok(registry.skills.length >= 5);
  assert.equal(registry.registry, "local");
});

test("searchRegistry ranks exact name matches first", async () => {
  const registry = await loadRegistry();
  const results = searchRegistry(registry, "web-search");
  assert.equal(results[0].name, "web-search");
});

test("searchRegistry matches on tags", async () => {
  const registry = await loadRegistry();
  const results = searchRegistry(registry, "marketing");
  const names = results.map((s) => s.name);
  assert.ok(names.includes("social-content"));
  assert.ok(names.includes("launch-strategy"));
});

test("searchRegistry returns all skills for an empty query", async () => {
  const registry = await loadRegistry();
  const results = searchRegistry(registry, "");
  assert.equal(results.length, registry.skills.length);
});

test("searchRegistry returns nothing for a non-matching query", async () => {
  const registry = await loadRegistry();
  const results = searchRegistry(registry, "zzz-nonexistent-zzz");
  assert.equal(results.length, 0);
});

test("findSkill is case-insensitive", async () => {
  const registry = await loadRegistry();
  const skill = findSkill(registry, "Competitive-Intel");
  assert.ok(skill);
  assert.equal(skill?.name, "competitive-intel");
});
