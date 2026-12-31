# 🎲 Random Number Generator

A fast, zero-dependency, cryptographically secure **Random Number Generator** web app built with vanilla HTML, CSS, and JavaScript. Uses the browser's **Web Crypto API (`CSPRNG`)** with rejection sampling to produce unbiased random integers and customizable decimals for games, lotteries, testing, and statistics.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Web Crypto API](https://img.shields.io/badge/CSPRNG-Web%20Crypto%20API-38bdf8?style=flat-square)
![Dependencies](https://img.shields.io/badge/dependencies-0-34d399?style=flat-square)
![Tests](https://img.shields.io/badge/tests-9%20passing-34d399?style=flat-square)

---

## ✨ Features

- 🔐 **Cryptographically Secure Randomness (CSPRNG)** — Powered by `crypto.getRandomValues()` with a 53-bit float helper and automatic fallback to `Math.random()` when Web Crypto is unavailable.
- ⚖️ **Unbiased Integer Generation** — Uses rejection sampling for ranges up to 2³² (`0x100000000`) to eliminate modulo bias.
- 🎯 **Integers & Custom Decimals** — Switch between whole numbers and floating-point values with precision from **1 to 10 decimal places**.
- ➖ **Negative Number Support** — Toggle negative bounds on or off cleanly with synchronized input constraints.
- ⚡ **Quick Range Presets** — One-click presets for:
  - `1 – 100`
  - `Lottery (1–49)`
  - `Dice (1–6)`
  - `-100 – 100`
  - `0 – 1 (Decimal, 4 dp)`
- ⇄ **Instant Bound Swap** — Swap minimum and maximum inputs in a single click.
- 📋 **One-Click Copy** — Copy the active result or any recent history item directly to your clipboard (includes legacy fallback for restricted contexts).
- 🕘 **Recent History** — Tracks your last **12 generated numbers** along with their bounds, with quick copy and clear controls.
- ✅ **Live Validation** — Validates bounds, empty inputs, decimal precision, negative-number rules, and safe integer limits with clear inline alerts.
- ♿ **Accessible & Responsive** — Built with semantic HTML, `aria-live` announcements, `focus-visible` states, `tabular-nums`, mobile-friendly layout, and `prefers-reduced-motion` support.
- 🌑 **Clean Dark UI** — Modern dark-mode card layout styled with CSS custom properties.

---

## 📁 Project Structure

```text
Number-generator/
├── index.html     # Semantic UI structure and controls
├── styles.css     # Dark-mode theme, layout, animations, and responsive styles
├── app.js         # DOM wiring, validation feedback, clipboard copy, and history
├── rng.js         # UMD core module (browser global window.RNG & Node CommonJS)
├── rng.test.js    # Unit test suite using node:assert/strict
└── README.md      # Project documentation
```

---

## 🚀 Getting Started

No build step or package installation is required.

### Option 1: Open directly
Clone the repository and open `index.html` in any modern browser:

```bash
git clone https://github.com/pabitralenka07/Number-generator.git
cd Number-generator
open index.html
```

### Option 2: Run with a local server
```bash
# Using Python 3
python3 -m http.server 8000

# Or using Node (npx)
npx serve .
```

Then visit `http://localhost:8000`.

---

## 🧪 Running Tests

The core RNG and validation module is tested with Node's built-in `assert/strict` module (no external test runner needed):

```bash
node rng.test.js
```

Current test coverage includes:
- Inclusive positive integer bounds
- Equal `min` and `max` (integers & decimals)
- Negative bounds rejection and generation (all-negative & cross-zero)
- Decimal bounds validation and precision formatting
- Empty and swapped (`min > max`) bound checks
- Decimal places range validation (`1–10`)

---

## 🧩 Programmatic Usage (`rng.js`)

`rng.js` is shipped as a UMD module, so you can reuse it directly in Node.js or in the browser:

```js
const { validateConfig, generateRandomNumber } = require('./rng.js');

const config = {
  minRaw: '1',
  maxRaw: '49',
  allowNegative: false,
  allowDecimals: false,
};

const validation = validateConfig(config);
if (validation.valid) {
  const result = generateRandomNumber(config);
  console.log(result.value, result.formatted);
}
```

### Exported API

| Function | Description |
| --- | --- |
| `validateConfig(options)` | Validates bounds, sign rules, decimal mode, and precision (`1–10`). |
| `generateRandomNumber(options)` | Validates options and returns `{ ok, value, formatted, config }` or `{ ok: false, error }`. |
| `randomIntInclusive(min, max)` | Generates an inclusive integer using rejection sampling (for spans `<= 2³²`). |
| `randomUnitFloat()` | Generates a uniform float in `[0, 1)` with 53-bit precision via Web Crypto. |

---

## 🌐 Deployment

Because this is a pure static site, you can deploy it in seconds with:
- **GitHub Pages** — *Settings → Pages → Deploy from branch `main` (root `/`)*
- **Vercel / Netlify / Cloudflare Pages** — Import the repository with no build command and output directory `.`

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m "feat: add your feature"`)
4. Push to the branch (`git push origin feat/your-feature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See the repository for details.

---

<p align="center">
  Built with 💙 by <a href="https://github.com/pabitralenka07">@pabitralenka07</a>
</p>
