import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDiscount } from './pricing.js';

test('normal discount', () => assert.equal(applyDiscount(200, 25), 150));
test('100% discount is free', () => assert.equal(applyDiscount(200, 100), 0));
test('negative discount never raises the price', () => assert.equal(applyDiscount(200, -50), 200));
test('over-100% discount never goes negative', () => assert.equal(applyDiscount(200, 150), 0));
