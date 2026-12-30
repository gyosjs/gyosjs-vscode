# GyosJS for Visual Studio Code

Official editor support for [GyosJS](https://github.com/gyosjs/gyosjs), a reactive HTML library for server-rendered websites and boosted MPA navigation.

The extension helps you write GyosJS templates without requiring a framework-specific build step or JavaScript language server. It understands the public template contract and works in desktop VS Code and browser-based VS Code clients.

> The extension is currently a preview. Diagnostics are intentionally conservative while the GyosJS API stabilizes.

## Features

- Syntax highlighting for GyosJS directives, structural directives, event handlers, bindings, interpolations, and auto-scope attributes.
- Attribute completion for the full built-in template and MPA Boost API.
- Generic reactive attribute support for ARIA, data, form metadata, and custom attributes.
- Value completion for transitions, validators, hydration strategies, swap modes, HTTP methods, bindings, events, and modifiers.
- Hover documentation with a runnable syntax example and a link to the canonical GyosJS documentation.
- Snippets for scopes, keyed loops, conditionals, validated forms, reveals, portals, boosted layouts, partial router actions, persisted media, and strict-CSP CDN setup.
- Conservative diagnostics for deterministic contract mistakes such as orphan branches, malformed `*for`, invalid modifiers, unsafe model paths, and missing companion directives.
- Workspace-aware semantic highlighting, completion, hover, Ctrl+Click, and references for scopes, members, aliases, refs, and GyosJS registries.
- Runtime API and component-context IntelliSense for inline scripts and expressions, including `Gyos.provide/inject`, `Gyos.setCspNonce`, event channels, `$refs`, `$inject`, `$emit`, `$on`, `$watch`, and form-state helpers.
- Cross-template navigation for dependency keys, `g-on:*` channels, `g-ref` members, `*for` sources/aliases, custom transitions, validators, and pipes.
- MPA Boost target navigation, static HTML route navigation, persist references, and a `GyosJS: Audit MPA Boost` workspace command.

```html
<main g-scope="Cart" g-outlet>
  <ul>
    <li *for="line, index in lines" g-key="line.id">
      <input g-model.number="line.quantity">
      <span>{line.total}</span>
    </li>
  </ul>
</main>
```

## Template Support

Language features activate for:

- HTML (`html`)
- PHP templates (`php`)
- Blade language IDs used by common Laravel extensions (`blade` and `laravel-blade`)

Snippets are registered directly for HTML and PHP. In Blade files, completions, hovers, diagnostics, and injected syntax highlighting remain available when the installed Blade extension exposes one of the supported language IDs.

GyosJS deliberately supports custom directives, validators, transitions, and DOM events. The extension does not report unknown custom `g-*` attributes or custom transition names as errors.

Add `g-ignore` to a subtree when GyosJS should not process it. The extension follows the same boundary and suppresses GyosJS diagnostics inside that subtree.

## Runtime Compatibility

### Formatting text expressions

The development version warns when a closed single/double-quoted string in a scoped `{expression}` contains a raw line break (`multiline-interpolation-string`). Generic HTML formatters can introduce this while wrapping long text. Prefer a short binding such as `{message}` with a scope field/getter, or `g-text="message"`. For a specific element, Prettier also supports an HTML `<!-- prettier-ignore -->` comment immediately before it.

This is a targeted diagnostic, not a formatter or a complete JavaScript validator. It does not change format-on-save settings or rewrite strings. It skips server blocks, ignored/raw-text regions, content replaced by `g-text`/`g-html`, incomplete strings, template literals, entities and expressions with slash tokens outside strings. A missing warning does not establish that an expression is valid. See [the reproducible case and validation](docs/FORMATTING.md).

### Published contract

Extension `0.3.x` tracks GyosJS `0.4.x`, including `g-boost-errors`, `g-head-persist`, `g-router-remove` and navigation hooks with context/unsubscribe. Older GyosJS apps still receive these suggestions; check the runtime version before using new APIs. Strict-CSP expressions remain a restricted subset of JavaScript.

The standard and CSP builds use the same template attributes, so highlighting, completion, hover, and navigation work for both. The CSP build intentionally accepts a smaller expression language. The extension does not execute expressions or attempt full CSP-expression validation; use the CSP compatibility table in the GyosJS documentation when authoring strict-CSP templates.

### Live search and scope cleanup in GyosJS 0.7.0+

Type `gyos-search` in HTML or PHP to insert a [live search form](https://gyosjs.dev/api/g-search). The first tab stop sets the target ID in both places. Leave the action out to use the current path. Return the same results wrapper from the server, even for an empty list.

```html
<form method="get" g-boost g-search g-target="#results">
  <input type="search" name="q" aria-label="Search products">
  <button>Search</button>
</form>
<section id="results" aria-live="polite"></section>
```

Bare `g-search` waits 350 ms after typing. Use a non-negative integer in milliseconds to change the delay. A single select or submit runs immediately. Warnings cover static fallback cases. Server-rendered values and registrations loaded dynamically may require a runtime check. An indexed `Gyos.directive('search', ...)` takes priority across the workspace.

Hover over `Gyos.scope` for guidance on [`ctx.signal`](https://gyosjs.dev/api/ctx-signal). Pass it to `fetch` or `addEventListener` to cancel work when the scope unmounts. Read the fresh signal in `onMount(ctx)` each time a persisted scope remounts.

## Commands And Settings

Open the Command Palette and run:

- `GyosJS: Open Documentation`
- `GyosJS: Open API Reference`
- `GyosJS: Open MPA Boost Guide`

Set `gyosjs.diagnostics.enabled` to `false` for a workspace or file scope to disable diagnostics without disabling completions and hovers.

Workspace indexing starts lazily after GyosJS syntax is detected. It honors VS Code `files.exclude`, skips common dependency/cache/generated paths, and ignores `.min.js`, `.d.ts`, and files larger than 512 KiB by default.

- Add project-specific path fragments to `gyosjs.indexing.exclude`.
- Change `gyosjs.indexing.maxFileSizeKb` when authored GyosJS source legitimately exceeds the default limit.
- Set `gyosjs.indexing.enabled` to `false` to disable cross-file indexing.

## Installation

Install **GyosJS** from the Visual Studio Marketplace or Open VSX. For local testing, build a VSIX and install it with **Extensions: Install from VSIX...**:

```bash
npm ci
npm run package
```

## Development

Development and packaging require Node.js 22.12 or newer. VS Code 1.90 remains the minimum editor version.

```bash
npm ci
npm run check
npm run test:integration
npm run test:web
```

`npm run check` performs TypeScript checking, unit tests, and a production build. Integration tests start an isolated desktop Extension Host; web tests start VS Code for the Web in headless Chromium.

The language contract is maintained in `src/language/contract.ts`. Any contract change should be checked against the matching GyosJS runtime source and user documentation before release.

## Privacy

The extension does not collect telemetry, execute template expressions, start a language server, or send document contents over the network. Documentation commands only open public `github.com/gyosjs/gyosjs` pages in your browser.

## License

[MIT](LICENSE.md)
