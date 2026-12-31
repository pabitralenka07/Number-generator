(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RNG = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Returns a cryptographically uniform random 32-bit unsigned integer
   * using Web Crypto when available, falling back to Math.random().
   * @returns {number}
   */
  function randomUint32() {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.crypto &&
      typeof globalThis.crypto.getRandomValues === 'function'
    ) {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return buf[0];
    }
    return Math.floor(Math.random() * 0x100000000);
  }

  /**
   * Returns a cryptographically uniform floating-point value in [0, 1)
   * with 53 bits of precision when Web Crypto is available.
   * @returns {number}
   */
  function randomUnitFloat() {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.crypto &&
      typeof globalThis.crypto.getRandomValues === 'function'
    ) {
      const buf = new Uint32Array(2);
      globalThis.crypto.getRandomValues(buf);
      // Combine top 21 bits of buf[0] and all 32 bits of buf[1] -> 53-bit integer
      const high = buf[0] >>> 11;
      const low = buf[1];
      return (high * 0x100000000 + low) / 0x20000000000000;
    }
    return Math.random();
  }

  /**
   * Generates an unbiased random integer in [min, max] inclusive
   * using rejection sampling when range fits safely in JS integers.
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  function randomIntInclusive(min, max) {
    if (min === max) return min;
    const span = max - min + 1;

    if (span <= 0x100000000) {
      const limit = Math.floor(0x100000000 / span) * span;
      let candidate = randomUint32();
      while (candidate >= limit) {
        candidate = randomUint32();
      }
      return min + (candidate % span);
    }

    return min + Math.floor(randomUnitFloat() * span);
  }

  /**
   * Validates user inputs and returns parsed bounds or an error message.
   * @param {object} options
   * @param {string|number} options.minRaw
   * @param {string|number} options.maxRaw
   * @param {boolean} options.allowNegative
   * @param {boolean} options.allowDecimals
   * @param {string|number} [options.decimalPlaces=2]
   * @returns {{ valid: boolean, error?: string, min?: number, max?: number, decimalPlaces?: number }}
   */
  function validateConfig(options) {
    const {
      minRaw,
      maxRaw,
      allowNegative = false,
      allowDecimals = false,
      decimalPlaces = 2,
    } = options;

    const minStr = String(minRaw ?? '').trim();
    const maxStr = String(maxRaw ?? '').trim();

    if (minStr === '' || maxStr === '') {
      return { valid: false, error: 'Please enter both minimum and maximum values.' };
    }

    const min = Number(minStr);
    const max = Number(maxStr);

    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      return { valid: false, error: 'Minimum and maximum must be valid numbers.' };
    }

    if (!allowNegative && (min < 0 || max < 0)) {
      return {
        valid: false,
        error: 'Negative numbers are disabled. Enable "Allow negative values" to use negative bounds.',
      };
    }

    if (!allowDecimals && (!Number.isInteger(min) || !Number.isInteger(max))) {
      return {
        valid: false,
        error: 'Decimal bounds require "Allow decimal numbers" to be enabled.',
      };
    }

    if (min > max) {
      return {
        valid: false,
        error: 'Minimum value cannot be greater than maximum value.',
      };
    }

    let parsedPlaces = 0;
    if (allowDecimals) {
      parsedPlaces = Number(decimalPlaces);
      if (!Number.isInteger(parsedPlaces) || parsedPlaces < 1 || parsedPlaces > 10) {
        return {
          valid: false,
          error: 'Decimal places must be a whole number between 1 and 10.',
        };
      }
    } else if (max - min > Number.MAX_SAFE_INTEGER - 1) {
      return {
        valid: false,
        error: 'Integer range is too large for exact precision.',
      };
    }

    return {
      valid: true,
      min,
      max,
      decimalPlaces: parsedPlaces,
    };
  }

  /**
   * Generates a random number (integer or decimal) based on validated options.
   * @param {object} options
   * @returns {{ ok: boolean, value?: number, formatted?: string, error?: string, config?: object }}
   */
  function generateRandomNumber(options) {
    const check = validateConfig(options);
    if (!check.valid) {
      return { ok: false, error: check.error };
    }

    const { min, max, decimalPlaces } = check;

    if (!options.allowDecimals) {
      const value = randomIntInclusive(min, max);
      return {
        ok: true,
        value,
        formatted: String(value),
        config: check,
      };
    }

    if (min === max) {
      const rounded = Number(min.toFixed(decimalPlaces));
      return {
        ok: true,
        value: rounded,
        formatted: rounded.toFixed(decimalPlaces),
        config: check,
      };
    }

    const scale = Math.pow(10, decimalPlaces);
    const minScaled = Math.ceil(min * scale - 1e-9);
    const maxScaled = Math.floor(max * scale + 1e-9);

    let value;
    if (maxScaled >= minScaled && maxScaled - minScaled <= Number.MAX_SAFE_INTEGER - 1) {
      const pickedScaled = randomIntInclusive(minScaled, maxScaled);
      value = pickedScaled / scale;
    } else {
      const raw = min + randomUnitFloat() * (max - min);
      value = Number(raw.toFixed(decimalPlaces));
    }

    // Clamp to avoid floating-point drift outside [min, max]
    if (value < min) value = min;
    if (value > max) value = max;

    // Normalize -0 to 0
    if (Object.is(value, -0)) value = 0;

    return {
      ok: true,
      value,
      formatted: value.toFixed(decimalPlaces),
      config: check,
    };
  }

  return {
    validateConfig,
    generateRandomNumber,
    randomIntInclusive,
    randomUnitFloat,
  };
});
