import fs from 'fs';
import path from 'path';
import { createIntl, createIntlCache } from 'react-intl';
import config from '@plone/volto/registry';
import { applySchemaEnhancer } from '@plone/volto/helpers/Extensions/withBlockSchemaEnhancer';
import { applyBlockDefaults } from '@plone/volto/helpers/Blocks/Blocks';
import AccordionLayoutSchema from './components/manage/Blocks/Accordion/LayoutSchema';
import applyConfig from './index';

const intl = createIntl({ locale: 'en', messages: {} }, createIntlCache());

const DOCS_FILE = path.join(
  __dirname,
  'components/manage/Blocks/Accordion/docs.block.md',
);
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;

// Resolve the schema the way the @blocks-schema endpoint does: outside the
// editor, with only the block type as data, then the enhancer chain.
const resolveSchema = (blockConfig) => {
  const formData = { '@type': blockConfig.id };
  const schema = blockConfig.blockSchema({
    data: formData,
    intl,
    props: { data: formData },
  });
  return applySchemaEnhancer({
    schema,
    formData,
    intl,
    blocksConfig: { [blockConfig.id]: blockConfig },
  });
};

describe('accordion blockSchema', () => {
  const blockConfig = applyConfig(config).blocks.blocksConfig.accordion;

  it('is registered in the block configuration', () => {
    expect(typeof blockConfig.blockSchema).toBe('function');
  });

  it('resolves outside the editor, with the styling enhancer applied', () => {
    const schema = resolveSchema(blockConfig);

    expect(Object.keys(schema.properties)).toEqual(
      expect.arrayContaining([
        'data',
        'headline',
        'title',
        'title_size',
        'right_arrows',
        'collapsed',
        'non_exclusive',
        'filtering',
        'styles',
      ]),
    );
    expect(schema.properties.styles.schema.properties).toHaveProperty('theme');
  });

  it('declares the defaults that Volto applies to the block data', () => {
    const { properties } = resolveSchema(blockConfig);

    expect(properties.right_arrows.default).toBe(true);
    expect(properties.collapsed.default).toBe(true);
    expect(properties.non_exclusive.default).toBe(true);
    expect(properties.filtering.default).toBe(false);
  });

  it('fills the defaults of an accordion without styles or boolean keys', () => {
    const data = { '@type': 'accordion', title_size: 'h3' };
    const result = applyBlockDefaults(
      { data, intl },
      { accordion: blockConfig },
    );

    expect(result).toMatchObject({
      title_size: 'h3',
      right_arrows: true,
      collapsed: true,
      non_exclusive: true,
      filtering: false,
    });
    // The styling enhancer makes Volto add an empty `styles`, so the views
    // must not take its presence as a chosen theme.
    expect(result.styles).toEqual({});
  });

  it('keeps the values stored in the block', () => {
    const data = {
      '@type': 'accordion',
      right_arrows: false,
      collapsed: false,
      non_exclusive: false,
      styles: { theme: 'primary' },
    };
    const result = applyBlockDefaults(
      { data, intl },
      { accordion: blockConfig },
    );

    expect(result).toMatchObject(data);
  });

  it('describes the panel title under the key the panels store it in', () => {
    const panelSchema = resolveSchema(blockConfig).properties.data.schema;

    expect(Object.keys(panelSchema.properties)).toEqual(['title']);
    expect(panelSchema.fieldsets[0].fields).toEqual(['title']);
  });
});

describe('accordion docs.block.md', () => {
  const file = fs.readFileSync(DOCS_FILE, 'utf8');
  const [, frontmatter] = file.match(FRONTMATTER) || [];
  const markdown = file.replace(FRONTMATTER, '');
  const blockConfig = applyConfig(config).blocks.blocksConfig.accordion;

  it('documents the accordion block', () => {
    expect(frontmatter).toBe('block: accordion');
  });

  it('starts with a summary paragraph', () => {
    const [summary] = markdown.trim().split(/\n\s*\n/);
    expect(summary).not.toMatch(/^#/);
    expect(summary.length).toBeGreaterThan(0);
  });

  it('uses no heading above ###', () => {
    expect(markdown).not.toMatch(/^#{1,2} /m);
  });

  it('explains every field of the block schema', () => {
    const { properties } = resolveSchema(blockConfig);

    for (const field of Object.keys(properties)) {
      expect(markdown).toMatch(new RegExp(`^- \`${field}[.\`]`, 'm'));
    }
  });

  it('leaves the behaviour of a missing field to the schema default', () => {
    const { properties } = resolveSchema(blockConfig);
    const withDefault = Object.keys(properties).filter(
      (name) => properties[name].default !== undefined,
    );

    expect(withDefault.length).toBeGreaterThan(0);
    for (const name of withDefault) {
      const [line] = markdown.match(new RegExp(`^- \`${name}\`: .*$`, 'm'));
      expect(line).not.toMatch(/missing/);
    }
  });

  it('documents only fields of the block schema', () => {
    const { properties } = resolveSchema(blockConfig);
    const fields = [...markdown.matchAll(/^- `([\w]+)[\w.<>]*`/gm)].map(
      ([, name]) => name,
    );

    expect(fields.length).toBeGreaterThan(0);
    for (const name of fields) {
      expect(Object.keys(properties)).toContain(name);
    }
  });

  it('lists exactly the layout fields that the block schema lacks', () => {
    const { properties } = resolveSchema(blockConfig);
    const paragraph = markdown
      .split(/\n\s*\n/)
      .find((text) => text.startsWith('The fields '));
    const fields = [...paragraph.matchAll(/`(\w+)`/g)].map(([, name]) => name);
    // `title` is in both schemas, and is documented with the block fields.
    const layoutOnly = Object.keys(AccordionLayoutSchema(intl).properties)
      .filter((name) => !(name in properties))
      .sort();

    expect(fields.sort()).toEqual(layoutOnly);
  });

  it('has JSON examples that are valid accordion data', () => {
    const panelFields = Object.keys(
      resolveSchema(blockConfig).properties.data.schema.properties,
    );
    const examples = [...markdown.matchAll(/```json\n([\s\S]*?)\n```/g)];
    expect(examples.length).toBeGreaterThan(0);

    for (const [, json] of examples) {
      const block = JSON.parse(json);
      expect(block['@type']).toBe('accordion');

      const { blocks, blocks_layout } = block.data;
      expect(blocks_layout.items.length).toBeGreaterThan(0);
      expect(Object.keys(blocks).sort()).toEqual(
        [...blocks_layout.items].sort(),
      );

      for (const panel of Object.values(blocks)) {
        expect(panel['@type']).toBe('accordionPanel');
        expect(typeof panel.title).toBe('string');
        expect(Object.keys(panel)).toEqual(expect.arrayContaining(panelFields));
        expect(Object.keys(panel.blocks).sort()).toEqual(
          [...panel.blocks_layout.items].sort(),
        );
      }
    }
  });
});
