# Figma MCP Bridge

[![Pairing with Hopp](https://gethopp.app/git/hopp-shield.svg?ref=hopp-repo)](https://gethopp.app)

- [Demo](#demo)
- [Quick Start](#quick-start)
- [Available Tools](#available-tools)
- [Local development](#local-development)
- [Structure](#structure)
- [How it works](#how-it-works)

<br/>

<img src="https://raw.githubusercontent.com/gethopp/figma-mcp-bridge/main/logo.png" alt="Figma MCP Bridge" align="center" />

<br/>

While other amazing Figma MCP servers like [Figma-Context-MCP](https://github.com/GLips/Figma-Context-MCP/) exist, one issues is the [API limiting](https://github.com/GLips/Figma-Context-MCP/issues/258) for free users.

The limit for free accounts is 6 requests per month, yes **per month**.

Figma MCP Bridge is a solution to this problem. It is a plugin + MCP server that streams live Figma document data to AI tools without hitting Figma API rate limits, so its Figma MCP for the rest of us ✊

It supports **multiple Figma files connected simultaneously**; open the plugin in each file and your AI agent can query any of them by `fileKey`. Single-file setups work exactly as before with no changes required.

It also includes a small, opt-in set of **write tools** for safe agent-driven edits — see [Editing Notes](#editing-notes) below.

## Demo

[Watch a demo of building a UI in Cursor with Figma MCP Bridge](https://youtu.be/ouygIhFBx0g)

[![Watch the video](https://img.youtube.com/vi/ouygIhFBx0g/maxresdefault.jpg)](https://youtu.be/ouygIhFBx0g)

## Quick Start

### 1. Add the MCP server to your favourite AI tool

Add the following to your AI tool's MCP configuration (e.g. Cursor, Windsurf, Claude Desktop):

```json
{
  "figma-bridge": {
    "command": "npx",
    "args": ["-y", "@gethopp/figma-mcp-bridge"]
  }
}
```

That's it — no binaries to download or install.

### 2. Add the Figma plugin

Download the plugin from the [latest release](https://github.com/gethopp/figma-mcp-bridge/releases) page, then in Figma go to `Plugins > Development > Import plugin from manifest` and select the `manifest.json` file from the `plugin/` folder.

### 3. Start using it 🎉

Open a Figma file, run the plugin, and start prompting your AI tool. The MCP server will automatically connect to the plugin.

To work across multiple files, just open the plugin in each Figma file. The bridge keeps all connections active and your AI agent can target any of them by `fileKey`.

If you want to know more about how it works, read the [How it works](#how-it-works) section.

## Available Tools

| Tool                           | Description                                                                                                                                                                                                                                                                                         |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `list_files`                   | List all connected Figma files (supports multi-file workflows)                                                                                                                                                                                                                                      |
| `get_document`                 | Get the current Figma page document tree                                                                                                                                                                                                                                                            |
| `get_selection`                | Get the currently selected nodes in Figma                                                                                                                                                                                                                                                           |
| `get_node`                     | Get a specific Figma node by ID (colon format, e.g. `4029:12345`)                                                                                                                                                                                                                                   |
| `get_styles`                   | Get all local paint, text, effect, and grid styles                                                                                                                                                                                                                                                  |
| `get_metadata`                 | Get file name, pages, and current page info                                                                                                                                                                                                                                                         |
| `get_design_context`           | Get a depth-limited tree optimized for understanding design context                                                                                                                                                                                                                                 |
| `get_variable_defs`            | Get all variable collections, modes, and values (design tokens)                                                                                                                                                                                                                                     |
| `get_screenshot`               | Export nodes as PNG/SVG/JPG/PDF (base64-encoded)                                                                                                                                                                                                                                                    |
| `save_screenshots`             | Export and save screenshots directly to the local filesystem                                                                                                                                                                                                                                        |
| `get_motion_styles`            | List all available animation presets (beta)                                                                                                                                                                                                                                                         |
| `get_node_motion`              | Read a node's current animation styles and properties (beta)                                                                                                                                                                                                                                        |
| `apply_animation_style`        | Apply a preset animation style to a node (beta)                                                                                                                                                                                                                                                     |
| `remove_animation_style`       | Remove an applied animation style from a node (beta)                                                                                                                                                                                                                                                |
| `apply_manual_keyframe_track`  | Apply a manual keyframe track to a node property (beta)                                                                                                                                                                                                                                             |
| `remove_manual_keyframe_track` | Remove a manual keyframe track from a node property (beta)                                                                                                                                                                                                                                          |
| `set_timeline_duration`        | Set the duration of a timeline in seconds (beta)                                                                                                                                                                                                                                                    |
| `set_node_visibility`          | Show or hide specific nodes                                                                                                                                                                                                                                                                         |
| `set_text_content`             | Replace the contents of a text node                                                                                                                                                                                                                                                                 |
| `set_text_properties`          | Patch font, size, alignment, auto-resize, color, and bounds on a text node                                                                                                                                                                                                                          |
| `set_node_properties`          | Patch common node properties: name, position, size, visibility, opacity, corner radius                                                                                                                                                                                                              |
| `set_solid_fill`               | Replace a node's fill or stroke with a single solid paint                                                                                                                                                                                                                                           |
| `set_gradient_fill`            | Replace a node's fill or stroke with a linear/radial/angular/diamond gradient                                                                                                                                                                                                                       |
| `set_effects`                  | Replace a node's effects list (drop/inner shadows, layer/background blurs)                                                                                                                                                                                                                          |
| `set_stroke_properties`        | Patch stroke weight, align, dash pattern, cap, and join                                                                                                                                                                                                                                             |
| `set_auto_layout`              | Configure auto-layout direction, padding, gap, alignment, sizing, and wrap                                                                                                                                                                                                                          |
| `create_page`                  | Create a new page in the document, optionally switching to it                                                                                                                                                                                                                                       |
| `create_frame`                 | Create a new frame, optionally under a parent                                                                                                                                                                                                                                                       |
| `create_text`                  | Create a new text node                                                                                                                                                                                                                                                                              |
| `create_shape`                 | Create a rectangle, ellipse, or line                                                                                                                                                                                                                                                                |
| `create_image`                 | Create an image-backed rectangle from a local path, URL, or data URI                                                                                                                                                                                                                                |
| `import_html_layers`           | Bulk-import an html-figma layer tree (JSON) as frames, text, rectangles, and vectors                                                                                                                                                                                                                |
| `duplicate_nodes`              | Duplicate nodes in place                                                                                                                                                                                                                                                                            |
| `reparent_nodes`               | Move nodes into another parent                                                                                                                                                                                                                                                                      |
| `group_nodes`                  | Wrap a list of nodes (sharing a parent) in a new group                                                                                                                                                                                                                                              |
| `ungroup_node`                 | Ungroup a group or frame — children move up to its parent                                                                                                                                                                                                                                           |
| `set_selection`                | Set the page selection to a list of node IDs (works in Dev Mode)                                                                                                                                                                                                                                    |
| `scroll_and_zoom_into_view`    | Frame the viewport around the given nodes (works in Dev Mode)                                                                                                                                                                                                                                       |
| `delete_nodes`                 | Delete nodes with explicit confirmation                                                                                                                                                                                                                                                             |
| `create_variable_collection`   | Create a local variable collection (design tokens); returns its default mode ID                                                                                                                                                                                                                     |
| `create_variables`             | Create design-token variables in a collection (batch, hex for COLOR)                                                                                                                                                                                                                                |
| `set_bound_variable`           | Bind a variable to a node field (`fill`, `cornerRadius`, `padding*`, `opacity`, `width`, `height`, …); text fields (`fontFamily`, `fontSize`, `fontStyle`, `fontWeight`, `letterSpacing`, `lineHeight`, `paragraphSpacing`, `paragraphIndent`) bind to TEXT nodes only; omit `variableId` to unbind |
| `update_variable_values`       | Update values of existing variables in a batch (hex for COLOR, number for FLOAT)                                                                                                                                                                                                                    |
| `delete_variables`             | Delete variables by ID (batch, per-variable results; unknown IDs report errors)                                                                                                                                                                                                                     |
| `delete_variable_collection`   | Delete a collection and all of its variables in one call                                                                                                                                                                                                                                            |
| `create_text_style`            | Create a named text style (e.g. 'H1', 'Body') with font, size, line height, letter spacing, and optional variable bindings                                                                                                                                                                          |
| `create_effect_style`          | Create a named effect style (e.g. 'effect/card-shadow') from drop/inner shadows and blurs, with per-effect variable bindings                                                                                                                                                                        |
| `set_effect_style`             | Apply an effect style to a node, or detach it (pass `styleId: ''`)                                                                                                                                                                                                                                  |
| `delete_effect_style`          | Delete a local effect style by ID (`delete_nodes` cannot remove a style — a style is not a node)                                                                                                                                                                                                    |

All tools accept an optional `fileKey` parameter when multiple Figma files are connected. Use `list_files` to discover connected files and their keys.

### Editing Notes

- Edit tools work only when the plugin is opened in Figma's design editor (Dev Mode is read-only — they will return a clear error there).
- The current user must have permission to edit the target file.
- `delete_nodes` is intentionally gated behind `confirm: true`.
- Text edits automatically load the fonts currently used by the target text node before applying the new content.
- New text nodes default to `Inter Regular` unless a font is provided.
- `create_image` reads local paths relative to the MCP server working directory unless you pass an absolute path.
- `import_html_layers` takes a JSON file produced by [html-figma](https://github.com/sergcen/html-to-figma)'s browser `htmlToFigma()`. The path resolves relative to the MCP server working directory and must stay inside it, even when absolute. Everything lands inside one wrapper frame, and the response reports `layerCount` against `expectedLayerCount` so partial imports are visible.
- `create_page` returns the new page's ID — pass it as `parentId` to `create_frame` / `create_text` / `create_shape` / `create_image` to author content on that page without switching the editor.

### What You Can Build

With the current write surface, an agent can build a basic slide deck in a new empty Figma file: create slide frames, style titles and body copy, lay out rectangles/ellipses/lines for cards and dividers, duplicate slide templates, reparent content into the right frame, and adjust common geometry/visual properties — including solid/gradient paints, shadows and blurs, stroke geometry, and auto-layout configuration.

The current version is intentionally limited — no components/instances, no paint style authoring (text and effect style authoring are supported via `create_text_style` / `create_effect_style`), no per-segment text styling, and no vector boolean operations yet.

Design-token variables can be authored: create a collection with `create_variable_collection`, add tokens in one batch with `create_variables` (COLOR accepts a hex string), then bind them to nodes with `set_bound_variable`. Multi-mode collections are not supported yet — the collection's default mode is used.

Tokens can also be maintained after creation: update values with `update_variable_values`, unbind a field by omitting `variableId` in `set_bound_variable`, and clean up with `delete_variables` / `delete_variable_collection`.

> **Text-field bindings:** `fontFamily`/`fontSize`/`fontStyle`/`fontWeight` bind faithfully as STRING/FLOAT variables. `lineHeight` and `letterSpacing` have units in Figma (`PIXELS`/`PERCENT`) but variables are bare numbers — a FLOAT variable binds as **pixels**, not percent. Convert `lineHeight: 1.5` (1.5×) to `150` (percent) or `24` (pixels at 16px font) before creating the variable. This is a Figma platform limitation, not a bridge defect.

> **Text style authoring:** `create_text_style` creates a named Figma text style with font, size, line height, letter spacing, and other properties. Its `lineHeight`/`letterSpacing` take `{value, unit}` objects (or `{unit:'AUTO'}` for line height), not bare numbers — Figma stores units there, unlike the per-field `lineHeightPx`/`letterSpacingPx` on `set_text_properties`. Pass `variableBindings` (`{field: variableId}`) to bind variables to the style's own properties — the style then resolves those properties from the variables. Use `get_styles` to list existing styles and their IDs; applying a style to a text node (`setTextStyleIdAsync`) is not exposed yet.

> **Effect style authoring:** `create_effect_style` stores a named effect style; `set_effect_style` applies it to a node (`styleId: ''` detaches); `delete_effect_style` removes one. Each entry in `effects` takes the same shape as `set_effects` — `{type, color, offset, radius, spread, blendMode, visible}` for shadows, `{type, radius}` for blurs — plus an optional **nested** `variableBindings` map.
>
> The nesting is not cosmetic: Figma binds effect variables **per effect**, not per style. `EffectStyle` has no `setBoundVariable` (unlike `TextStyle`), so bindings are applied with `setBoundVariableForEffect(effect, field, variable)` on each effect object and surface as `style.boundVariables.effects` — an **array** of aliases, one per bound field. This is why `create_effect_style` looks different from `create_text_style`, which binds at style level.
>
> Bindable effect fields are `color`, `radius`, `spread`, `offsetX`, `offsetY`. `color`/`spread`/`offsetX`/`offsetY` require a shadow effect; `radius` works on shadows and blurs. A shadow-only field on a blur is rejected at the schema.
>
> `showShadowBehindNode` (Figma's "Show behind transparent areas", `DROP_SHADOW` only, default `false`) is accepted on both `set_effects` and `create_effect_style`. Turn it on for shadows authored on frames whose fill lives on a child — with it off, the shadow follows the node's opaque geometry rather than its bounds.

## Local development

This repo uses [Bun](https://bun.sh) as its package manager and script runner throughout. Install it first if you don't have it.

#### 1. Clone this repository locally

```bash
git clone git@github.com:gethopp/figma-mcp-bridge.git
```

#### 2. Install root tooling

Install the root dependencies once. This runs Husky's `prepare` script, which installs the Git pre-commit hook that formats staged files with Prettier.

```bash
cd figma-mcp-bridge && bun install
```

#### 3. Build the server

```bash
cd server && bun install && bun run build
```

#### 4. Build the plugin

```bash
cd plugin && bun install && bun run build
```

#### 5. Add the MCP server to your favourite AI tool

For local development, add the following to your AI tool's MCP config:

```json
{
  "figma-bridge": {
    "command": "node",
    "args": ["/path/to/figma-mcp-bridge/server/dist/index.js"]
  }
}
```

### Code style

The repo is formatted with [Prettier](https://prettier.io) (config in `.prettierrc`). A Husky pre-commit hook runs `lint-staged`, which formats only your staged files, so commits stay formatted automatically. You can also run it manually:

```bash
bun run format        # format the whole repo
bun run format:check  # verify formatting without writing (useful in CI)
```

## Structure

```
Figma-MCP-Bridge/
├── plugin/   # Figma plugin (TypeScript/React)
└── server/   # MCP server (TypeScript/Node.js)
    └── src/
        ├── index.ts      # Entry point
        ├── bridge.ts     # WebSocket bridge to Figma plugin
        ├── leader.ts     # Leader: HTTP server + bridge
        ├── follower.ts   # Follower: proxies to leader via HTTP
        ├── node.ts       # Dynamic leader/follower role switching
        ├── election.ts   # Leader election & health monitoring
        ├── tools.ts      # MCP tool definitions
        └── types.ts      # Shared types
```

## How it works

There are two main components to the Figma MCP Bridge:

### 1. The Figma Plugin

The Figma plugin is the user interface for the Figma MCP Bridge. You run this inside the Figma file you want to use the MCP server for, and its responsible for getting you all the information you need.

### 2. The MCP Server

The MCP server is the core of the Figma MCP Bridge. It maintains a registry of WebSocket connections keyed by `fileKey`, so multiple Figma files can be connected simultaneously. The server is responsible for:

- Handling WebSocket connections from one or more Figma plugin instances
- Routing tool calls to the correct file based on `fileKey`
- Forwarding responses back to the AI client
- Handling leader election (as we can have only one WS connection to an MCP server at a time)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FIGMA (Browser)                                │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         Figma Plugin                                  │  │
│  │                    (TypeScript/React)                                 │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ WebSocket
                                      │ (ws://localhost:1994/ws)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          PRIMARY MCP SERVER                                 │
│                         (Leader on :1994)                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  Bridge                                    Endpoints:               │    │
│  │  • Manages WebSocket conn                  • /ws    (plugin)        │    │
│  │  • Forwards requests to plugin             • /ping  (health)        │    │
│  │  • Routes responses back                   • /rpc   (followers)     │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                           ▲                              ▲
                           │ HTTP /rpc                    │ HTTP /rpc
                           │ POST requests                │ POST requests
                           │                              │
         ┌─────────────────┴───────────┐    ┌─────────────┴───────────────┐
         │    FOLLOWER MCP SERVER 1    │    │    FOLLOWER MCP SERVER 2    │
         │                             │    │                             │
         │  • Pings leader /ping       │    │  • Pings leader /ping       │
         │  • Forwards tool calls      │    │  • Forwards tool calls      │
         │    via HTTP /rpc            │    │    via HTTP /rpc            │
         │  • If leader dies →         │    │  • If leader dies →         │
         │    attempts takeover        │    │    attempts takeover        │
         └─────────────────────────────┘    └─────────────────────────────┘
                    ▲                                      ▲
                    │                                      │
                    │ MCP Protocol                         │ MCP Protocol
                    │ (stdio)                              │ (stdio)
                    ▼                                      ▼
         ┌─────────────────────────────┐    ┌─────────────────────────────┐
         │      AI Tool / IDE 1        │    │      AI Tool / IDE 2        │
         │      (e.g., Cursor)         │    │      (e.g., Cursor)         │
         └─────────────────────────────┘    └─────────────────────────────┘
```
