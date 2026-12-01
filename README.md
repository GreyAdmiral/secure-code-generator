# secure-code-generator

> Secure password, PIN, token and random captcha string generator with cryptographically strong randomness..

## Install

#### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/secure-code-generator@1.0.4/dist/secure-code-generator.min.js"></script>
```

or

```html
<script src="https://unpkg.com/secure-code-generator@1.0.4/dist/secure-code-generator.min.js"></script>
```

#### Import

Run the command in the console

```shell
npm i secure-code-generator
```

Perform the import

```javascript
const SecureCodeGenerator = require('secure-code-generator');
```

or

```javascript
import SecureCodeGenerator from 'secure-code-generator';
```

## Options

Type: `object`

### length

Type: `number`<br>
Default: `12`

The length of the generated password

### symbols

Type: `string`<br>
Default: `!#$%&*+,-./:;<=>?@[]^_{|}~`

Custom set of symbol characters

### unique

Type: `boolean`<br>
Default: `true`

Whether generated characters must be unique

### requireEachClass

Type: `boolean`<br>
Default: `true`

Whether to include at least one character from each class (lowercase, uppercase, digits, symbols)

## Usage

#### CDN

```html
<script src="https://cdn.jsdelivr.net/npm/secure-code-generator@1.0.4/dist/secure-code-generator.min.js"></script>

...

<script>
   const generator = new SecureCodeGenerator();
   var password = generator.generatePassword();
</script>
```

or

```html
<script src="https://cdn.jsdelivr.net/npm/secure-code-generator@1.0.4/dist/secure-code-generator.min.js"></script>

...

<script>
   var generator = new SecureCodeGenerator({ length: 16, symbols: '!@#$%' });
   var password = generator.generatePassword();
</script>
```

#### Import

```javascript
const SecureCodeGenerator = require('secure-code-generator');

const generator = new SecureCodeGenerator();
const password = generator.generatePassword();
```

or

```javascript
import SecureCodeGenerator from 'secure-code-generator';

const generator = new SecureCodeGenerator({ length: 16 });
const password = generator.generatePassword();
```

## Methods

### generatePassword([length])

Generates a secure password.

- **length** `number` — password length (defaults to constructor value)
- **Returns:** `string`

### generateMany([count], [length])

Generates an array of unique passwords.

- **count** `number` — how many passwords (default: `5`)
- **length** `number` — password length (default: constructor value)
- **Returns:** `Array<string>`

### generatePin([length])

Generates a PIN code (3–12 digits). Excludes uniform patterns like `0000` or `1111`.

- **length** `number` — PIN length (default: `4`)
- **Returns:** `string`

### generateCaptcha([length], [options])

Generates a captcha string.

- **length** `number` — captcha length (default: `6`)
- **options** `object`
   - **includeDigits** `boolean` — include digits (default: `true`)
   - **excludeAmbiguous** `boolean` — exclude visually similar characters (`O0Il1S5`) (default: `true`)
- **Returns:** `string`

### generateToken([bytes]) _(static)_

Generates a cryptographically secure hex token.

- **bytes** `number` — token length in bytes (default: `32`, range: `1–256`)
- **Returns:** `string`

## Note

All random values are generated using `crypto.getRandomValues` / `webcrypto.getRandomValues` with bias-free rejection sampling to ensure uniform distribution.
