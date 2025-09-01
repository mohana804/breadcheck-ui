import { Mark } from '@tiptap/core';

export const ClauseContractMark = Mark.create({
  name: 'clauseContractMark',

  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-clause-contract-id'),
        renderHTML: (attributes) => {
          if (!attributes.id) return {};
          return {
            'data-clause-contract-id': attributes.id,
            class: `clause-contract_${attributes.id}`
          };
        }
      },
      selected: {
        default: false,
        parseHTML: () => false,
        renderHTML: () => {
          return {};
        }
      },
      type: {
        default: null,
        parseHTML: (element) => element.getAttribute('data-clause-type'),
        renderHTML: (attributes) => {
          if (!attributes.type) return {};
          return {
            'data-clause-type': attributes.type
          };
        }
      }
    };
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-clause-contract-id]'
      }
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', HTMLAttributes, 0];
  }
});
