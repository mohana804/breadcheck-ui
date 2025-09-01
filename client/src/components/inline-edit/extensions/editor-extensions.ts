import Blockquote from '@tiptap/extension-blockquote';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import StarterKit from '@tiptap/starter-kit';
import ImageResize from 'tiptap-extension-resize-image';

import {
  ClauseContractMark,
  ContractFieldSync,
  CustomComment,
  CustomContentControl,
  CustomFieldStyle,
  CustomFontFamily,
  CustomTable,
  CustomTableCell,
  CustomTableHeader,
  CustomTableRow,
  FontSize,
  HighlightClauseSelected,
  HighlightDocxCCNode,
  SearchAndReplace,
  TrackChangesExtension,
  TrackedDelete,
  TrackedInsert
} from './custom-extension';

export const getExtensions = (
  editMode: 'online-edit' | 'normal' = 'normal',
  email?: string,
  collaborative: boolean = false,
  yDoc?: any,
  provider?: any
) => [
  StarterKit.configure({
    strike: false
  }),
  TrackChangesExtension.configure({
    editMode: editMode,
    email: email,
    collaborative: collaborative,
    yDoc: yDoc,
    provider: provider
  }),

  TrackedInsert,
  TrackedDelete,
  SearchAndReplace,
  Underline,
  CustomTable.configure({
    resizable: true
  }),
  CustomTableRow,
  CustomTableHeader,
  CustomTableCell,
  CustomFieldStyle,
  CustomContentControl,
  ClauseContractMark,
  Color,
  Highlight,
  HighlightClauseSelected,
  HighlightDocxCCNode,
  Blockquote,
  TextAlign.configure({
    types: ['heading', 'paragraph']
  }),
  ImageResize.configure({
    allowBase64: true
  }),
  TextStyle.configure({
    HTMLAttributes: {
      class: 'text-style'
    }
  }),
  CustomFontFamily,
  FontSize,
  CustomComment.configure({
    HTMLAttributes: {
      class: 'editor-my-comment'
    }
  }),
  // LanguageTool.configure({
  //   language: 'auto',
  //   apiUrl: 'https://api.languagetool.org/v2/check',
  //   automaticMode: true
  // }),
  Link.configure({
    openOnClick: true,
    autolink: true,
    defaultProtocol: 'https',
    protocols: ['http', 'https'],
    isAllowedUri: (url, ctx) => {
      try {
        const parsedUrl = url.includes(':') ? new URL(url) : new URL(`${ctx.defaultProtocol}://${url}`);

        if (!ctx.defaultValidate(parsedUrl.href)) {
          return false;
        }

        const disallowedProtocols = ['ftp', 'file', 'mailto'];
        const protocol = parsedUrl.protocol.replace(':', '');

        if (disallowedProtocols.includes(protocol)) {
          return false;
        }

        const allowedProtocols = ctx.protocols.map((p) => (typeof p === 'string' ? p : p.scheme));

        if (!allowedProtocols.includes(protocol)) {
          return false;
        }

        const disallowedDomains = ['example-phishing.com', 'malicious-site.net'];
        const domain = parsedUrl.hostname;

        if (disallowedDomains.includes(domain)) {
          return false;
        }

        return true;
      } catch {
        return false;
      }
    },
    shouldAutoLink: (url) => {
      try {
        const parsedUrl = url.includes(':') ? new URL(url) : new URL(`https://${url}`);

        const disallowedDomains = ['example-no-autolink.com', 'another-no-autolink.com'];
        const domain = parsedUrl.hostname;

        return !disallowedDomains.includes(domain);
      } catch {
        return false;
      }
    }
  }),
  ContractFieldSync
];
