import { test } from "node:test";
import assert from "node:assert/strict";
import { infoCommand } from "../src/commands/info.js";
import { searchCommand } from "../src/commands/search.js";

test("info renders details for a known skill", async () => {
  const output = await infoCommand("competitive-intel");
  assert.match(output, /Name {10}competitive-intel/);
  assert.match(output, /Version/);
  assert.match(output, /web-search@\^2\.0\.0/);
});

test("info throws for an unknown skill", async () => {
  await assert.rejects(() => infoCommand("nope"), /not found in registry/);
});

test("search renders a human-readable list", async () => {
  const output = await searchCommand("research");
  assert.match(output, /matching "research"/);
  assert.match(output, /competitive-intel/);
});
