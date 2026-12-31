'use strict';

const assert = require('node:assert/strict');
const { validateConfig, generateRandomNumber } = require('./rng.js');

function test(name, fn) {
  try {
    fn();
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

test('generates integers inclusively within positive bounds', () => {
  const seen = new Set();
  for (let i = 0; i < 400; i++) {
    const res = generateRandomNumber({
      minRaw: '1',
      maxRaw: '5',
      allowNegative: false,
      allowDecimals: false,
    });
    assert.equal(res.ok, true);
    assert.ok(Number.isInteger(res.value));
    assert.ok(res.value >= 1 && res.value <= 5);
    seen.add(res.value);
  }
  assert.deepEqual([...seen].sort((a, b) => a - b), [1, 2, 3, 4, 5]);
});

test('handles equal min and max for integers and decimals', () => {
  const intRes = generateRandomNumber({
    minRaw: '42',
    maxRaw: '42',
    allowNegative: false,
    allowDecimals: false,
  });
  assert.equal(intRes.ok, true);
  assert.equal(intRes.value, 42);
  assert.equal(intRes.formatted, '42');

  const decRes = generateRandomNumber({
    minRaw: '3.5',
    maxRaw: '3.5',
    allowNegative: false,
    allowDecimals: true,
    decimalPlaces: 2,
  });
  assert.equal(decRes.ok, true);
  assert.equal(decRes.value, 3.5);
  assert.equal(decRes.formatted, '3.50');
});

test('rejects negative bounds when allowNegative is false', () => {
  const res = validateConfig({
    minRaw: '-5',
    maxRaw: '10',
    allowNegative: false,
    allowDecimals: false,
  });
  assert.equal(res.valid, false);
  assert.match(res.error, /Negative numbers are disabled/);
});

test('generates negative and cross-zero integers when allowNegative is true', () => {
  let sawNegative = false;
  let sawPositive = false;
  for (let i = 0; i < 300; i++) {
    const res = generateRandomNumber({
      minRaw: '-10',
      maxRaw: '10',
      allowNegative: true,
      allowDecimals: false,
    });
    assert.equal(res.ok, true);
    assert.ok(Number.isInteger(res.value));
    assert.ok(res.value >= -10 && res.value <= 10);
    if (res.value < 0) sawNegative = true;
    if (res.value > 0) sawPositive = true;
  }
  assert.equal(sawNegative, true);
  assert.equal(sawPositive, true);
});

test('generates all-negative range accurately', () => {
  for (let i = 0; i < 100; i++) {
    const res = generateRandomNumber({
      minRaw: '-50',
      maxRaw: '-20',
      allowNegative: true,
      allowDecimals: false,
    });
    assert.equal(res.ok, true);
    assert.ok(res.value >= -50 && res.value <= -20);
  }
});

test('rejects decimal bounds when allowDecimals is false', () => {
  const res = validateConfig({
    minRaw: '1.5',
    maxRaw: '5',
    allowNegative: false,
    allowDecimals: false,
  });
  assert.equal(res.valid, false);
  assert.match(res.error, /Decimal bounds require/);
});

test('generates decimal numbers within bounds and formatted to requested places', () => {
  for (let i = 0; i < 200; i++) {
    const res = generateRandomNumber({
      minRaw: '-2.5',
      maxRaw: '2.5',
      allowNegative: true,
      allowDecimals: true,
      decimalPlaces: 3,
    });
    assert.equal(res.ok, true);
    assert.ok(res.value >= -2.5 && res.value <= 2.5);
    assert.match(res.formatted, /^-?\d+\.\d{3}$/);
  }
});

test('rejects min > max and empty inputs', () => {
  const swapped = validateConfig({
    minRaw: '100',
    maxRaw: '10',
    allowNegative: false,
    allowDecimals: false,
  });
  assert.equal(swapped.valid, false);
  assert.match(swapped.error, /cannot be greater/);

  const empty = validateConfig({
    minRaw: '',
    maxRaw: '10',
    allowNegative: false,
    allowDecimals: false,
  });
  assert.equal(empty.valid, false);
});

test('validates decimalPlaces bounds 1..10', () => {
  const invalid = validateConfig({
    minRaw: '0',
    maxRaw: '1',
    allowNegative: false,
    allowDecimals: true,
    decimalPlaces: 12,
  });
  assert.equal(invalid.valid, false);
});
