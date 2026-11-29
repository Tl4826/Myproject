import assert from 'node:assert/strict';
import { FOOD_CLASSES, NUTRITION, NUTRITION_DATASET_INFO } from '../src/lib/data.js';

const missing = FOOD_CLASSES.filter(label => !Object.hasOwn(NUTRITION, label));
const duplicates = FOOD_CLASSES.filter((label, index) => FOOD_CLASSES.indexOf(label) !== index);

assert.equal(FOOD_CLASSES.length, 100, `Expected 100 model labels; found ${FOOD_CLASSES.length}`);
assert.equal(duplicates.length, 0, `Duplicate model labels: ${duplicates.join(', ')}`);
assert.equal(missing.length, 0, `Missing nutrition entries: ${missing.join(', ')}`);
assert.equal(NUTRITION_DATASET_INFO.status, 'prototype_estimates');

for (const label of FOOD_CLASSES) {
  const entry = NUTRITION[label];
  assert.ok(Array.isArray(entry) && entry.length === 5, `Invalid nutrition tuple for ${label}`);
  assert.ok(typeof entry[0] === 'string' && entry[0].trim(), `Missing display name for ${label}`);
  for (const value of entry.slice(1)) {
    assert.ok(Number.isFinite(value) && value >= 0, `Invalid nutrient value for ${label}`);
  }
}

console.log(`Nutrition coverage OK: ${FOOD_CLASSES.length}/${FOOD_CLASSES.length} labels; all values are finite, non-negative reference estimates.`);
