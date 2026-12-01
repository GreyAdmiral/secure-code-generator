'use strict';

//@ts-check

/**
 * @typedef {Object} GenCaptchaOptions
 * @property {boolean} [includeDigits=true]
 * @property {boolean} [excludeAmbiguous=true]
 */

class SecureCodeGenerator {
   #digits;
   #classes;
   #pool;
   #length;
   #unique;
   #requireEachClass;

   static DEFAULT_SYMBOLS = '!#$%&*+,-./:;<=>?@[]^_{|}~';
   static AMBIGUOUS = 'O0Il1S5';
   static #buf = new Uint32Array(1);

   /**
    * @param {Object} options
    * @param {number} [options.length]
    * @param {string} [options.symbols]
    * @param {boolean} [options.unique=true]
    * @param {boolean} [options.requireEachClass=true]
    */
   constructor(options = {}) {
      const { length = 12, symbols = SecureCodeGenerator.DEFAULT_SYMBOLS, unique = true, requireEachClass = true } = options;

      const raw = {
         lower: SecureCodeGenerator.#range(97, 122),
         upper: SecureCodeGenerator.#range(65, 90),
         digits: SecureCodeGenerator.#range(48, 57),
         symbols: [...symbols],
      };

      this.#classes = Object.entries(raw).filter(([, chars]) => chars.length > 0);

      if (this.#classes.length === 0) {
         throw new Error('The character set is empty, generation is not possible');
      }

      this.#pool = this.#classes.flatMap(([, chars]) => chars);
      this.#length = length;
      this.#unique = unique;
      this.#requireEachClass = requireEachClass;
      this.#digits = raw.digits;

      this.#validate(length);
   }

   get length() {
      return this.#length;
   }

   get poolSize() {
      return this.#pool.length;
   }

   get classNames() {
      return this.#classes.map(([name]) => name);
   }

   /**
    * @description Password generation
    * @param {number} [length]
    * @returns {string}
    */
   generatePassword(length = this.#length) {
      this.#validate(length);

      const chars = [];
      const used = new Set();

      if (this.#requireEachClass) {
         for (const [, cls] of this.#classes) {
            const ch = cls[SecureCodeGenerator.#randomInt(cls.length)];

            chars.push(ch);
            used.add(ch);
         }
      }

      if (this.#unique) {
         const rest = SecureCodeGenerator.#shuffle(this.#pool.filter((ch) => !used.has(ch)));

         for (let i = 0; chars.length < length; i++) {
            chars.push(rest[i]);
         }
      } else {
         while (chars.length < length) {
            chars.push(this.#pool[SecureCodeGenerator.#randomInt(this.#pool.length)]);
         }
      }

      return SecureCodeGenerator.#shuffle(chars).join('');
   }

   /**
    * @description Generating an array with passwords
    * @param {number} [count=5]
    * @param {number} [length]
    * @returns {Array<string>}
    */
   generateMany(count = 5, length = this.#length) {
      const maxPossible = BigInt(this.poolSize) ** BigInt(length);
      const countBig = BigInt(count);

      if (countBig > maxPossible) {
         throw new RangeError(`${count} requested, but only ${maxPossible} unique passwords are possible`);
      }

      const set = new Set();

      while (set.size < count) {
         set.add(this.generatePassword(length));
      }

      return [...set];
   }

   /**
    * @description Pin code generation
    * @param {number} [length=4]
    * @returns {string}
    */
   generatePin(length = 4) {
      if (!Number.isInteger(length) || length < 3 || length > 12) {
         throw new RangeError('PIN length: 3 to 12');
      }

      for (let attempt = 0; attempt < 20; attempt++) {
         let pin = '';

         for (let i = 0; i < length; i++) {
            pin += this.#digits[SecureCodeGenerator.#randomInt(this.#digits.length)];
         }

         if (new Set(pin).size > 1) return pin;
      }

      throw new Error('Failed to generate PIN, please try again');
   }

   /**
    * @description Captcha generation
    * @param {number} [length=6]
    * @param {GenCaptchaOptions} [options]
    * @returns {string}
    */
   generateCaptcha(length = 6, options = {}) {
      const { includeDigits = true, excludeAmbiguous = true } = options;
      const ambiguous = new Set(SecureCodeGenerator.AMBIGUOUS);

      /**  @type {Array<string>} letters */
      let letters = this.#classes.filter(([name]) => name === 'lower' || name === 'upper').flatMap(([, c]) => c);
      if (excludeAmbiguous) letters = letters.filter((ch) => !ambiguous.has(ch.toUpperCase()));

      const pool = includeDigits ? [...letters, ...this.#digits] : letters;
      if (pool.length === 0) throw new Error('The character set is empty, generation is not possible');

      const used = new Set();
      const chars = [];

      while (chars.length < length) {
         const ch = pool[SecureCodeGenerator.#randomInt(pool.length)];

         if (!this.#unique || !used.has(ch)) {
            chars.push(ch);
            used.add(ch);
         }
      }

      return SecureCodeGenerator.#shuffle(chars).join('');
   }

   /**
    * @description Token generation
    * @param {number} [bytes=32]
    * @returns {string}
    */
   static generateToken(bytes = 32) {
      if (!Number.isInteger(bytes) || bytes < 1 || bytes > 256) {
         throw new RangeError('Token length: 1 to 256 bytes');
      }

      const buf = new Uint8Array(bytes);
      SecureCodeGenerator.#getRandomValues(buf);

      return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
   }

   /**
    * @description Password length validation
    * @param {number} length
    */
   #validate(length) {
      if (!Number.isInteger(length) || length < 1) {
         throw new RangeError('Length must be a positive integer');
      }

      const min = this.#requireEachClass ? this.#classes.length : 1;

      if (length < min) {
         throw new RangeError(`Minimum length: ${min}`);
      }

      if (this.#unique && length > this.#pool.length) {
         throw new RangeError(`For unique characters, maximum ${this.#pool.length}`);
      }
   }

   /**
    * @description Generating a Character Array
    * @param {number} start
    * @param {number} end
    * @returns {Array<string>}
    */
   static #range(start, end) {
      return Array.from({ length: end - start + 1 }, (_, i) => String.fromCharCode(start + i));
   }

   /**
    * @description Cryptographically strong integer at [0, max) with tail discarding
    * @param {number} max
    * @returns {number}
    */
   static #randomInt(max) {
      const limit = Math.floor(0x100000000 / max) * max;
      let x;

      do {
         SecureCodeGenerator.#getRandomValues(SecureCodeGenerator.#buf);
         x = SecureCodeGenerator.#buf[0];
      } while (x >= limit);

      return x % max;
   }

   /**
    * @description Unified source of random bytes
    * @param {Uint32Array<ArrayBuffer> | Uint8Array<ArrayBuffer>} buf
    * @returns {void}
    */
   static #getRandomValues(buf) {
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
         crypto.getRandomValues(buf);
      } else {
         const { webcrypto } = require('node:crypto');
         webcrypto.getRandomValues(buf);
      }
   }

   /**
    * @description Array shuffle
    * @param {Array<unknown>} arr
    * @returns {Array<unknown>}
    */
   static #shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
         const j = SecureCodeGenerator.#randomInt(i + 1);
         [arr[i], arr[j]] = [arr[j], arr[i]];
      }

      return arr;
   }
}

module.exports = SecureCodeGenerator;
