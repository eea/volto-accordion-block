# @eeacms/volto-accordion-block

[![Releases](https://img.shields.io/github/v/release/eea/volto-accordion-block)](https://github.com/eea/volto-accordion-block/releases)
[![Pipeline](https://ci.eionet.europa.eu/buildStatus/icon?job=volto-addons%2Fvolto-accordion-block%2Fmaster&subject=master)](https://ci.eionet.europa.eu/view/Github/job/volto-addons/job/volto-accordion-block/job/master/display/redirect)
[![Coverage](https://sonarqube.eea.europa.eu/api/project_badges/measure?project=volto-accordion-block&metric=coverage)](https://sonarqube.eea.europa.eu/dashboard?id=volto-accordion-block)

[Volto](https://github.com/plone/volto) accordions block.

## Features

- [Accordion Component Storybook](https://eea.github.io/eea-storybook/?path=/story/components-accordion--default).
- Block documentation and schema for the `@blocks-schema` endpoint of the Volto server, for agents and reference docs. The endpoint requires `Volto 19.6` or later; older versions ignore the block's `docs.block.md` file.

![Volto Block Accordion](https://raw.githubusercontent.com/eea/volto-accordion-block/master/docs/volto-accordion-block.gif "Volto Block Accordion")

## Requirements

### Backend

- [Plone](https://plone.org/download)
- [plone.restapi](https://pypi.org/project/plone.restapi/)

### Frontend

- Node.js: `>=22.0.0`

## Installation

1. Make sure you have a [Plone backend](https://plone.org/download) up-and-running at http://localhost:8080/Plone

   ```Bash
   docker compose up backend
   ```

1. Start Volto frontend

* If you already have a volto project, just update `package.json`:

   ```JSON
   "dependencies": {
       "@eeacms/volto-accordion-block": "*"
   }
   ```

   and `volto.config.js`:

   ```JavaScript
   const addons = ['@eeacms/volto-accordion-block'];
   ```

* If not, create one with Cookieplone, as recommended by the official Plone documentation for Volto 18+:

   ```
   uvx cookieplone project
   cd project-title
   ```

1. Install or update dependencies, then start the project:

   ```
   make install
   ```

   For a Cookieplone project, start the backend and frontend in separate terminals:

   ```
   make backend-start
   make frontend-start
   ```

1. Go to http://localhost:3000

1. Happy editing!

## Upgrade

### Upgrading to 14.1

> Upgrading from `14.0.0` needs no content migration. Two things render differently.

The block data keeps its shape, but the rendered markup and the applied defaults changed:

- **The panel title is a `button` inside the heading.** Until `14.0.0` the heading itself carried `role="button"` and `tabindex`, which `aria-allowed-role` rejects on `h1`-`h6` and which hides the heading from screen readers. From `14.1.0` the title renders as `h2`-`h6` (or a `div` when `title_size` is not set) wrapping `button.accordion-title`, with `aria-expanded` and `aria-controls` pointing to the panel. Custom CSS that targets `.title[role="button"]` or assumes the heading is the clickable element has to move to `button.accordion-title`.
- **The block defaults apply when the block renders.** `right_arrows`, `collapsed` and `non_exclusive` default to `true`. Accordions edited in the sidebar already store them, because the form writes the defaults when it opens. Accordions created through the REST API, or migrated without those keys, now render with the icons on the right, all panels collapsed, and several panels open at once. Set the fields explicitly on those blocks to keep a different behaviour.

> Projects on the EEA theme need `@eeacms/volto-eea-design-system` `1.70.1` or newer, which styles the title inside the heading wrapper. On `1.70.0` the theme targets the heading itself, so the panel borders, the active background and the arrow colours are lost.

### Upgrading to 14.x

> This version requires `Volto 18` or `Volto 19`. Volto 17 is no longer supported.

The block, its schema and the panels widget keep the same API, so upgrading from 13.x on Volto 18 needs no code changes. The release adds Volto 19 support and moves the repository to the Volto 19 layout, where the published package lives in `packages/volto-accordion-block`.

#### Breaking changes

- **Volto 17 is dropped.** Stay on 13.x if the project runs Volto 17.
- **Node.js 22 or newer is required** (`engines.node >= 22`), 13.x declared no engine.

### Upgrading to 13.x

> This version requires `Volto >= 17.18` or `Volto 18+`. It removes the custom `EditBlockWrapper` and `NewBlockAddButton` components in favor of Volto's built-in block chrome provided by `BlocksForm`.

#### Breaking changes

- **Removed the "Section help" button.** The `?` icon that appeared in the inner block toolbar and opened the sidebar to display editing instructions has been removed. The `instructions` field is still available in the accordion schema and still rendered in the sidebar panel, but there is no longer a per-block shortcut button to reveal it.
- **Removed `EditBlockWrapper.jsx` and `NewBlockAddButton.jsx`.** Any code importing these from `@eeacms/volto-accordion-block` will break. Use Volto's built-in `EditBlockWrapper` from `@plone/volto/components/manage/Blocks/Block/EditBlockWrapper` if you need a custom wrapper.
- **`disableInnerButtons`** is now implemented via a CSS class (`.disable-inner-buttons`) instead of a JS-level `disabled` prop on the removed wrapper.

## License

See [LICENSE.md](LICENSE.md) for details.

## Funding

[European Environment Agency (EU)](http://eea.europa.eu)
