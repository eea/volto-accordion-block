---
block: accordion
---

Groups content into collapsible panels, each with a title and its own blocks. Use it for FAQs, long reference pages, or any content that readers scan by title before opening.

The panels live in `data`, in the same format as a page: `data.blocks` maps panel IDs to panels, and `data.blocks_layout.items` lists those IDs in display order. Every ID must appear in both, and the accordion must hold at least one panel.

Each panel is itself a container. It has `"@type": "accordionPanel"`, a `title`, and its own `blocks` and `blocks_layout`, again in the same format as a page. A panel can hold any block that the site allows, unless `allowedBlocks` restricts them.

Panel IDs are part of the page URL: `?activeAccordion=<id>,<id>` opens those panels. Keep the IDs of existing panels when you change their content.

### Fields

- `data`: `{ "blocks": {...}, "blocks_layout": { "items": [...] } }`, with the panels keyed by a unique ID (normally a UUID).
- `data.blocks.<id>.title`: the text of the panel's title bar. Readers filter on it when `filtering` is on.
- `data.blocks.<id>.blocks` and `data.blocks.<id>.blocks_layout`: the panel's content.
- `headline`: optional heading shown above the accordion.
- `title`: a name for the block that only editors see. It is not shown to readers.
- `title_size`: the heading level of the panel titles, one of `h2`, `h3`, `h4`, `h5` or `h6`.
- `collapsed`: when `true`, all panels start closed. When `false`, the first panel starts open.
- `non_exclusive`: when `true`, several panels can be open at once. When `false`, opening a panel closes the others.
- `right_arrows`: when `true`, the open and close icons are on the right of the titles. When `false`, they are on the left.
- `filtering`: when `true`, a text field above the panels filters them by title.
- `styles.theme`: one of the theme colors configured for the site in `config.settings.themeColors`. When missing, the accordion uses the default theme of the block configuration, if the site sets one.

A field that is missing takes the `default` of the returned schema. A site can change these defaults, so read them from the schema instead of assuming them.

The fields `allowedBlocks`, `placeholder`, `instructions`, `required`, `fixed`, `fixedLayout`, `disableNewBlocks`, `disableInnerButtons`, `readOnly`, `readOnlyTitles` and `readOnlySettings` lock or guide the block when it is part of a content type's layout. Leave them out of regular page content.

### Example

```json
{
  "@type": "accordion",
  "headline": "Frequently asked questions",
  "title_size": "h3",
  "collapsed": true,
  "non_exclusive": true,
  "right_arrows": true,
  "filtering": false,
  "data": {
    "blocks": {
      "5d7c2a1e-3b4f-4c8a-9e21-7f6b0d3c8a11": {
        "@type": "accordionPanel",
        "title": "How do I register?",
        "blocks": {
          "a3e9f0b2-6c1d-4e7a-8b54-2d9c7e1f0a22": {
            "@type": "slate",
            "value": [
              {
                "type": "p",
                "children": [
                  { "text": "Fill in the form on the registration page." }
                ]
              }
            ],
            "plaintext": "Fill in the form on the registration page."
          }
        },
        "blocks_layout": {
          "items": ["a3e9f0b2-6c1d-4e7a-8b54-2d9c7e1f0a22"]
        }
      },
      "9b1f4e6d-2a7c-4d3b-b8e0-5c6a1f2d9e33": {
        "@type": "accordionPanel",
        "title": "Can I cancel my registration?",
        "blocks": {
          "e7c0d5a9-1f3b-4a6e-9d82-4b8f2c6e1d44": {
            "@type": "slate",
            "value": [
              {
                "type": "p",
                "children": [
                  { "text": "Yes, up to one week before the event." }
                ]
              }
            ],
            "plaintext": "Yes, up to one week before the event."
          }
        },
        "blocks_layout": {
          "items": ["e7c0d5a9-1f3b-4a6e-9d82-4b8f2c6e1d44"]
        }
      }
    },
    "blocks_layout": {
      "items": [
        "5d7c2a1e-3b4f-4c8a-9e21-7f6b0d3c8a11",
        "9b1f4e6d-2a7c-4d3b-b8e0-5c6a1f2d9e33"
      ]
    }
  }
}
```
