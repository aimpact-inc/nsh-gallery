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

## Change what is shown

`galleries.json` lists the libraries and their pages. `site/` is the frame around them. A push to `main`, a run by hand
or the weekly schedule builds the libraries' default branches and publishes the site.
