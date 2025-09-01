import { Node, mergeAttributes } from '@tiptap/core';

export const CustomContentControl = Node.create({
  name: 'customContentControl',
  group: 'block',
  content: 'block+',
  addAttributes() {
    return {
      class: {
        default: null,
        parseHTML: (element) => element.getAttribute('class'),
        renderHTML: (attributes) => ({ class: attributes.class })
      },
      'data-clause-name': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-clause-name'),
        renderHTML: (attributes) =>
          attributes['data-clause-name'] ? { 'data-clause-name': attributes['data-clause-name'] } : {}
      },
      'data-clause-text': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-clause-text'),
        renderHTML: (attributes) =>
          attributes['data-clause-text'] ? { 'data-clause-text': attributes['data-clause-text'] } : {}
      }
    };
  },
  parseHTML() {
    return [
      {
        tag: 'div[class^="docx-cc_"]'
      }
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes), 0];
  }
});
