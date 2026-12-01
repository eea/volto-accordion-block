import { vi } from 'vitest';
import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import { Provider } from 'react-intl-redux';
import configureStore from 'redux-mock-store';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import Edit from './Edit';
import config from '@plone/volto/registry';
import { emptyBlocksForm } from '@plone/volto/helpers/Blocks/Blocks';

vi.mock('@plone/volto/components/manage/Blocks/Block/BlocksForm', () => ({
  __esModule: true,
  default: vi.fn(
    ({
      children,
      multiSelected,
      onSelectBlock,
      onChangeFormData,
      properties,
    }) => {
      const blockList = properties.blocks
        ? Object.entries(properties.blocks)
        : [];
      return (
        <div
          data-testid={`blocks-form-${properties.title || 'untitled'}`}
          data-multi-selected={(multiSelected || []).join(',')}
        >
          {blockList.map(([blockId, blockData], index) => (
            <div key={blockId}>
              <button
                type="button"
                aria-label={`Select ${blockId}`}
                onClick={(e) => onSelectBlock?.(blockId, null, e)}
              >
                Select {blockId}
              </button>
              {typeof children === 'function'
                ? children(
                    {
                      child: blockData,
                      childId: blockId,
                      index,
                    },
                    <div>EditBlock</div>,
                    {
                      allowedBlocks: [],
                      block: blockId,
                      data: blockData,
                      id: blockId,
                      index,
                      onChangeBlock: vi.fn(),
                      onSelectBlock,
                      onChangeFormData,
                      properties,
                      selected: false,
                      type: blockData['@type'],
                    },
                  )
                : null}
            </div>
          ))}
        </div>
      );
    },
  ),
}));

const mockBlocksToolbar = vi.fn();

vi.mock('@plone/volto/components/manage/Form/BlocksToolbar', () => ({
  __esModule: true,
  default: (props) => {
    mockBlocksToolbar(props);
    return <div>BlocksToolbar</div>;
  },
}));

const mockBlockDataForm = vi.fn();

vi.mock('@plone/volto/components/manage/Form/BlockDataForm', () => ({
  __esModule: true,
  default: (props) => {
    mockBlockDataForm(props);
    return <div>BlockDataForm</div>;
  },
}));

vi.mock('@plone/volto/components/manage/Sidebar/SidebarPortal', () => ({
  __esModule: true,
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock('@plone/volto/helpers//Extensions', () => ({
  withBlockExtensions: vi.fn((Component) => Component),
}));

vi.mock('@plone/volto/helpers/Blocks/Blocks', () => ({
  emptyBlocksForm: vi.fn(),
  getBlocksLayoutFieldname: () => 'blocks_layout',
}));

config.blocks.blocksConfig.accordion = {
  ...config.blocks.blocksConfig.accordion,
  titleIcons: {
    opened: {
      rightPosition: 'chevron left',
      leftPosition: 'chevron right',
    },
    closed: {
      rightPosition: 'chevron down',
      leftPosition: 'chevron down',
    },
    size: 'tiny',
    iconComponent: 'SemanticIcon',
    unfiltered: {
      rightPosition: 'chevron left',
      leftPosition: 'chevron right',
    },
    filtered: {
      rightPosition: 'chevron down',
      leftPosition: 'chevron down',
    },
  },
};

const mockStore = configureStore();
const store = mockStore({
  intl: {
    locale: 'en',
    messages: {},
  },
});

const mockData = {
  '@type': 'accordion',
  title: 'Accordion',
  data: {
    blocks: {
      1: {
        '@type': 'accordionPanel',
        title: 'Panel 1',
        blocks: {
          block1: {
            '@type': 'text',
          },
          block2: {
            '@type': 'text',
          },
        },
        blocks_layout: {
          items: ['block1', 'block2'],
        },
      },
      2: {
        '@type': 'accordionPanel',
        title: 'Panel 2',
        blocks: {
          block3: {
            '@type': 'text',
          },
          block4: {
            '@type': 'text',
          },
        },
        blocks_layout: {
          items: ['block3', 'block4'],
        },
      },
    },
    blocks_layout: {
      items: ['1', '2'],
    },
  },
};

describe('Edit Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the accordion title correctly', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText('Accordion')).toBeInTheDocument();
  });

  it('renders the accordion panels correctly', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByDisplayValue('Panel 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Panel 2')).toBeInTheDocument();
  });

  it('calls onChangeBlock when the title changes', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );
    const titleInput = screen.getByDisplayValue('Panel 1');
    fireEvent.change(titleInput, { target: { value: 'New Panel Title' } });
    expect(onChangeBlock).toHaveBeenCalled();
  });

  it('filters the accordion panels based on the filter value', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit
            data={{ ...mockData, filtering: true }}
            onChangeBlock={onChangeBlock}
          />
        </MemoryRouter>
      </Provider>,
    );
    const filterInput = screen.getByPlaceholderText('Type to filter...');
    fireEvent.change(filterInput, { target: { value: 'Panel 1' } });

    expect(screen.getByPlaceholderText('Enter Title')).toHaveDisplayValue(
      'Panel 1',
    );
    expect(screen.queryByDisplayValue('Panel 2')).not.toBeInTheDocument();
  });

  it('renders the block toolbar when a block is selected', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('BlocksToolbar')).toBeInTheDocument();
  });

  it('passes the selected child ID to BlocksToolbar', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Select block1' }));

    expect(mockBlocksToolbar).toHaveBeenLastCalledWith(
      expect.objectContaining({ selectedBlock: 'block1' }),
    );
  });

  it('renders the block data form in the sidebar portal', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText('BlockDataForm')).toBeInTheDocument();
  });

  it('passes the block data form the props core passes', () => {
    const onChangeBlock = vi.fn();
    const navRoot = { '@id': '/site' };
    const blocksErrors = { block1: { title: ['Required'] } };
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit
            data={mockData}
            selected={true}
            onChangeBlock={onChangeBlock}
            navRoot={navRoot}
            contentType="Document"
            blocksErrors={blocksErrors}
          />
        </MemoryRouter>
      </Provider>,
    );

    expect(mockBlockDataForm).toHaveBeenLastCalledWith(
      expect.objectContaining({
        onChangeBlock,
        navRoot,
        contentType: 'Document',
        errors: blocksErrors,
      }),
    );
  });

  it('reads the sidebar schema from the block configuration', () => {
    const accordionConfig = config.blocks.blocksConfig.accordion;
    const customSchema = vi.fn(() => ({
      title: 'Custom accordion',
      fieldsets: [{ id: 'default', title: 'Default', fields: ['data'] }],
      properties: { data: { title: 'Custom panels', type: 'panels' } },
      required: [],
    }));
    config.blocks.blocksConfig.accordion = {
      ...accordionConfig,
      blockSchema: customSchema,
    };
    try {
      render(
        <Provider store={store}>
          <MemoryRouter>
            <Edit data={mockData} selected={true} onChangeBlock={vi.fn()} />
          </MemoryRouter>
        </Provider>,
      );
    } finally {
      config.blocks.blocksConfig.accordion = accordionConfig;
    }

    expect(customSchema).toHaveBeenCalledWith(
      expect.objectContaining({ data: mockData, intl: expect.anything() }),
    );
    expect(mockBlockDataForm).toHaveBeenLastCalledWith(
      expect.objectContaining({
        title: 'Custom accordion',
        schema: expect.objectContaining({ title: 'Custom accordion' }),
      }),
    );
  });

  it('adds the disable-inner-buttons modifier when configured', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit
            data={{ ...mockData, disableInnerButtons: true }}
            onChangeBlock={onChangeBlock}
          />
        </MemoryRouter>
      </Provider>,
    );

    expect(screen.getByText('Accordion').closest('fieldset')).toHaveClass(
      'disable-inner-buttons',
    );
  });

  it('forwards nested multi-selected blocks to BlocksForm', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Select block1' }));
    fireEvent.click(screen.getByRole('button', { name: 'Select block2' }), {
      shiftKey: true,
    });

    expect(screen.getByTestId('blocks-form-Panel 1')).toHaveAttribute(
      'data-multi-selected',
      'block1,block2',
    );
  });

  it('keeps the panel title when all its blocks are deleted', () => {
    const onChangeBlock = vi.fn();
    const emptyForm = {
      blocks: { empty: { '@type': 'slate' } },
      blocks_layout: { items: ['empty'] },
    };
    emptyBlocksForm.mockReturnValue(emptyForm);
    const data = {
      ...mockData,
      data: {
        ...mockData.data,
        blocks: {
          ...mockData.data.blocks,
          1: {
            ...mockData.data.blocks[1],
            blocks: {},
            blocks_layout: { items: [] },
          },
        },
      },
    };

    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={data} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );

    const panel = onChangeBlock.mock.calls[0][1].data.blocks[1];
    expect(panel.title).toBe('Panel 1');
    expect(panel['@type']).toBe('accordionPanel');
    expect(panel.blocks).toEqual(emptyForm.blocks);
    expect(panel.blocks_layout).toEqual(emptyForm.blocks_layout);
  });

  it('uses the toolbar layout so deleted blocks do not come back', () => {
    const onChangeBlock = vi.fn();
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Select block1' }));
    onChangeBlock.mockClear();

    mockBlocksToolbar.mock.calls.at(-1)[0].onChangeBlocks({
      blocks: { block2: { '@type': 'text' } },
      blocks_layout: { items: ['block2'] },
    });

    const panel = onChangeBlock.mock.calls[0][1].data.blocks[1];
    expect(panel.title).toBe('Panel 1');
    expect(panel.blocks_layout.items).toEqual(['block2']);
  });

  it('fills a panel emptied from the toolbar in the same change', () => {
    const onChangeBlock = vi.fn();
    emptyBlocksForm.mockReturnValue({
      blocks: { empty: { '@type': 'slate' } },
      blocks_layout: { items: ['empty'] },
    });
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Edit data={mockData} selected={true} onChangeBlock={onChangeBlock} />
        </MemoryRouter>
      </Provider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Select block1' }));
    onChangeBlock.mockClear();

    mockBlocksToolbar.mock.calls.at(-1)[0].onChangeBlocks({
      blocks: {},
      blocks_layout: { items: [] },
    });

    const panel = onChangeBlock.mock.calls[0][1].data.blocks[1];
    expect(panel.title).toBe('Panel 1');
    expect(panel.blocks_layout.items).toEqual(['empty']);
  });
});
