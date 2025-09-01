import React, { useState, useCallback, useEffect } from 'react';

import { trackCommands, TrackChangesStatus } from '@manuscripts/track-changes-plugin';
import { Editor } from '@tiptap/react';

let isRemoveChildWrapped = false;

const wrapRemoveChildGlobally = () => {
  if (isRemoveChildWrapped || typeof window === 'undefined') return;

  const originalRemoveChild = Node.prototype.removeChild;
  (Node.prototype as any).removeChild = function (child: Node) {
    try {
      if (!child || !this.contains(child)) {
        if (process.env.NODE_ENV === 'development') {
          console.log(' Skipping removeChild - invalid operation');
        }
        return child;
      }
      return originalRemoveChild.call(this, child);
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.log(' removeChild failed:', error);
      }
      return child;
    }
  };

  isRemoveChildWrapped = true;
};

wrapRemoveChildGlobally();

export const useToolbarState = (
  editor: Editor | null,
  isTracking: boolean,
  setIsTracking: (value: boolean) => void //eslint-disable-line
) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchIndex, setSearchIndex] = useState(0);

  const [insertColor, setInsertColor] = useState('#58ce97');
  const [deleteColor, setDeleteColor] = useState('#d14758');

  const toggleTracking = useCallback(() => {
    if (!editor) return;

    try {
      if (isTracking) {
        trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
        setIsTracking(false);
      } else {
        trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);
        setIsTracking(true);
      }
    } catch (error) {
      console.log('Error in toggleTracking:', error);
    }
  }, [editor, isTracking, setIsTracking]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('URL', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    try {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    } catch (e: any) {
      alert(e.message);
    }
  }, [editor]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const results = document.querySelectorAll('.search-result, .ProseMirror .highlight, .tiptap-search-result');
      if (results.length > 1) {
        setSearchIndex((prev) => (prev + 1) % results.length);
      }
    }
  };

  useEffect(() => {
    if (editor) {
      editor.commands.setSearchTerm(searchTerm);
    }
  }, [searchTerm, editor]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-insert', insertColor);
    root.style.setProperty('--color-delete', deleteColor);
  }, [insertColor, deleteColor]);

  useEffect(() => {
    localStorage.setItem('insertColor', insertColor);
    localStorage.setItem('deleteColor', deleteColor);
  }, [insertColor, deleteColor]);

  useEffect(() => {
    const savedInsertColor = localStorage.getItem('insertColor');
    const savedDeleteColor = localStorage.getItem('deleteColor');
    if (savedInsertColor) setInsertColor(savedInsertColor);
    if (savedDeleteColor) setDeleteColor(savedDeleteColor);
  }, []);

  useEffect(() => {
    setSearchIndex(0);
  }, [searchTerm]);

  return {
    searchTerm,
    setSearchTerm,
    searchIndex,
    setSearchIndex,
    handleSearchKeyDown,

    toggleTracking,
    insertColor,
    setInsertColor,
    deleteColor,
    setDeleteColor,

    setLink
  };
};
