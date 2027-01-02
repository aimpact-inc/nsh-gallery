# NSH UI gallery

The galleries of four [Native Shell (NSH)](https://github.com/longbridge/nsh) UI libraries, running in the browser:

| Library | What it holds |
| --- | --- |
| [nsh-design](https://github.com/aimpact-inc/nsh-design) | Controls, icons, type and themes |
| [fin-ui](https://github.com/aimpact-inc/fin-ui) | Charts and cards for finance |
| [gen-ui](https://github.com/aimpact-inc/gen-ui) | Interfaces that stream in from a model |
| [nsh-dev-ui](https://github.com/aimpact-inc/nsh-dev-ui) | Workflows, whiteboards and developer tools |

Nothing here is a copy: each page is the library's own example, packaged with `nsh package --target web`. Every page
has an address, such as `#fin/workbench`.

The entry bar identifies the source of the displayed app (TSX or Rust). Both run as web packages here; neither
is automatically an installed desktop app. A TSX app can receive frontend-only OTA updates when its native shell,
native modules and bridge contract are unchanged. A change to the Rust renderer, component implementation or bridge
requires a new native build.

The entry bar also links to the other upstream consumer where one exists:

| Library | Displayed entry | Other upstream consumer (source only) |
| --- | --- | --- |
| NSH Design | [TSX gallery](https://github.com/aimpact-inc/nsh-design/tree/main/examples/gallery) | [Rust gallery library](https://github.com/aimpact-inc/nsh-design/tree/main/examples/gallery-rs) |
| Fin UI | [TSX gallery](https://github.com/aimpact-inc/fin-ui/tree/main/examples/gallery) | [Rust finance-catalog test](https://github.com/aimpact-inc/fin-ui/blob/main/catalog/rust/tests/surface.rs) |
| Gen UI | [Rust streaming example](https://github.com/aimpact-inc/gen-ui/tree/main/examples/streaming) | [TSX consumer](https://github.com/aimpact-inc/gen-ui/blob/main/tests/consumer/App.tsx) |
| Dev UI | [TSX gallery](https://github.com/aimpact-inc/nsh-dev-ui/tree/main/examples/gallery) | No equivalent native Rust gallery |

These are not paired runtime demos yet: Design's Rust consumer is a library test example, Fin's Rust consumer is a
catalog test, and Gen's TSX consumer has a different fixture from the streaming Rust example. Add a comparison page
only when its upstream example can be packaged with the existing web build and uses an equivalent shared fixture.
Do not copy upstream component implementations or claim native desktop verification from a web package.

The language button switches the frame and passes `?lang=en` or `?lang=zh` to the page. fin-ui and gen-ui pages follow it;
NSH Design, Dev UI and the fin-ui Workbench are in English only.

## Build

Put checkouts of the four repositories in one directory, then:

```sh
node build.mjs <that directory>          # every library
node build.mjs <that directory> fin gen  # only these
python3 -m http.server -d dist
```

You need the `nsh` CLI version that [the workflow](.github/workflows/pages.yml) names for the library, Rust with the `wasm32-unknown-unknown` target, and a clang that can target WebAssembly.
Apple's clang cannot. On macOS, install LLVM with Homebrew and point the build at it:

```sh
export CC_wasm32_unknown_unknown="$(brew --prefix llvm)/bin/clang"
export AR_wasm32_unknown_unknown="$(brew --prefix llvm)/bin/llvm-ar"
```

Run `node --test app.test.mjs` for the gallery navigation, source and update-boundary checks; no native toolchain is needed for this focused test.

## Change what is shown

`galleries.json` lists the libraries and their pages. `site/` is the frame around them. A push to `main`, a run by hand
or the weekly schedule builds the libraries' default branches and publishes the site.
