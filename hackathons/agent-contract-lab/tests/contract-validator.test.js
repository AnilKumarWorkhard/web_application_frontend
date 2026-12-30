import test from "node:test";
import assert from "node:assert/strict";
import { CONTRACT_SAMPLES, validatePayload } from "../contract-validator.js";

test("accepts a valid travel handoff", () => {
  const result = validatePayload(CONTRACT_SAMPLES.travel.payload);
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test("blocks non-empty private context", () => {
  const result = validatePayload(CONTRACT_SAMPLES.private.payload);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.startsWith("Privacy policy blocked private_context")));
});

test("rejects schema drift and unexpected properties", () => {
  const result = validatePayload(CONTRACT_SAMPLES.drift.payload);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.includes("nights must be a positive integer")));
  assert.ok(result.errors.some(error => error.includes("travelers must be a positive integer")));
  assert.ok(result.errors.some(error => error.startsWith("Unexpected property")));
  assert.ok(result.errors.some(error => error.startsWith("Missing required property: start_date")));
});

test("rejects impossible calendar dates", () => {
  const result = validatePayload({
    destination: "Pondicherry",
    start_date: "2027-02-30",
    nights: 2,
    travelers: 2
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.includes("real calendar date")));
});

test("accepts a leap day when the year is valid", () => {
  const result = validatePayload({
    destination: "Pondicherry",
    start_date: "2028-02-29",
    nights: 2,
    travelers: 2
  });
  assert.equal(result.ok, true);
});

test("rejects invalid JSON and non-object payloads", () => {
  assert.equal(validatePayload("{bad json").ok, false);
  assert.equal(validatePayload(["not", "an", "object"]).ok, false);
  assert.equal(validatePayload(null).ok, false);
});

test("rejects blank destinations and non-string preferences", () => {
  const result = validatePayload({
    destination: " ",
    start_date: "2027-02-10",
    nights: 2,
    travelers: 2,
    preferences: ["quiet", 42]
  });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some(error => error.includes("destination must be a non-empty string")));
  assert.ok(result.errors.some(error => error.includes("preferences must be an array of strings")));
});
