# Vendored browser dependencies

These files are served from kcan.cc so the player does not depend on public
CDNs at runtime. Keep the upstream version in the filename/comment when
upgrading.

| File | Upstream | Version |
| --- | --- | --- |
| `smplr/index.js` | <https://www.npmjs.com/package/smplr> | 1.2.0 (`dist/index.mjs`) |
| `smplr/index.legacy.js` | generated from `smplr/index.js` with Babel (`preset-env` targets EdgeHTML 14, `modules: commonjs`, wrapped as classic `window.Smplr`) | 1.2.0 |
| `opencc/full.js` | <https://www.npmjs.com/package/opencc-js> | 1.4.2 (`dist/umd/full.js`) |

All are used under their upstream licenses; see the npm packages for the
license text. The player keeps a CDN fallback if a local file is missing.
