import Comment from '@sereneinserenade/tiptap-comment-extension';

export const CustomComment = Comment.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      'data-comment-id': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-comment-id'),
        renderHTML: (attributes) => {
          return { 'data-comment-id': attributes['data-comment-id'] };
        }
      },
      'data-author-type': {
        default: null,
        parseHTML: (element) => element.getAttribute('data-author-type'),
        renderHTML: (attributes) => {
          return attributes['data-author-type'] ? { 'data-author-type': attributes['data-author-type'] } : {};
        }
      }
    };
  }
});
