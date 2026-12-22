import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docs = join(root, "docs");
const html = readFileSync(join(docs, "index.html"), "utf8");

test("page has document basics", () => {
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>[^<]*Afif Zakwan[^<]*<\/title>/);
  assert.match(html, /<meta\s+name="description"\s+content="[^"]+"/);
  assert.match(html, /<meta name="viewport"/);
});

test("every in-page nav anchor has a matching id", () => {
  const anchors = [...html.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1]);
  assert.ok(anchors.length > 0, "expected in-page anchors");
  for (const id of new Set(anchors)) {
    assert.ok(html.includes(`id="${id}"`), `missing id for #${id}`);
  }
});

test("local asset references exist", () => {
  const refs = [...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map((m) => m[1]);
  assert.ok(refs.includes("style.css"));
  assert.ok(refs.includes("resume/resume.pdf"));
  for (const ref of refs) {
    assert.ok(existsSync(join(docs, ref)), `missing local file: ${ref}`);
  }
});

test("resume is a real PDF and reasonably sized", () => {
  const pdf = join(docs, "resume", "resume.pdf");
  const head = readFileSync(pdf).subarray(0, 5).toString("latin1");
  assert.equal(head, "%PDF-");
  assert.ok(statSync(pdf).size < 1024 * 1024, "resume should be under 1 MB");
});

test("external links use https", () => {
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const h of hrefs.filter((h) => /^[a-z]+:/i.test(h))) {
    assert.ok(/^(https:|mailto:|tel:)/.test(h), `insecure or unexpected link: ${h}`);
  }
});

test("projects, experience and contact sections are present", () => {
  const cards = (html.match(/class="card"/g) || []).length;
  assert.equal(cards, 7, "expected 7 project cards");
  assert.equal((html.match(/class="job"/g) || []).length, 3, "expected 3 jobs");
  assert.match(html, /mailto:afifzakwanzaili@gmail\.com/);
  assert.match(html, /Download resume/);
});

test("no create-react-app leftovers", () => {
  assert.doesNotMatch(html, /learn react/i);
  assert.doesNotMatch(html, /root"?\s*\)|ReactDOM/);
  for (const gone of ["src", "public"]) {
    assert.equal(existsSync(join(root, gone)), false, `${gone} should be removed`);
  }
});
