import { Extension } from '@tiptap/core';

export const YjsPluginsExtension = Extension.create({
  name: 'yjsPluginsExtension',
  addProseMirrorPlugins() {
    return this.options.plugins || [];
  }
});
