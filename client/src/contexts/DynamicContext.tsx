'use client';

import React, { Dispatch, SetStateAction, createContext, useRef, useState } from 'react';

import { useImmer } from 'use-immer';

/* eslint-disable no-unused-vars */
type ContextType = {
  rows: any;
  isEditing: boolean;
  editedData: any;
  sidebarFieldsRegenKey: any;
  activeSidebarField: any;
  activeField: any;
  spacerInsertedRef: any;
  currentDragFieldRef: any;
  currentDragOverCanvasIdRef: any;
  setEditing: Dispatch<SetStateAction<any | undefined>>;
  setEditedData: Dispatch<SetStateAction<any | undefined>>;
  setSidebarFieldsRegenKey: Dispatch<SetStateAction<any | undefined>>;
  setActiveSidebarField: Dispatch<SetStateAction<any | undefined>>;
  setActiveField: Dispatch<SetStateAction<any | undefined>>;
  updateData: Dispatch<SetStateAction<any | undefined>>;
  handleCancelEditing: Dispatch<SetStateAction<any | undefined>>;
};
/* eslint-enable no-unused-vars */

const DynamicContext = createContext<ContextType>({
  rows: [],
  isEditing: false,
  editedData: undefined,
  sidebarFieldsRegenKey: Date.now(),
  activeSidebarField: undefined,
  activeField: undefined,
  spacerInsertedRef: { current: undefined },
  currentDragFieldRef: { current: undefined },
  currentDragOverCanvasIdRef: { current: undefined },
  setEditing: () => {},
  setEditedData: () => {},
  setSidebarFieldsRegenKey: () => {},
  setActiveSidebarField: () => {},
  setActiveField: () => {},
  updateData: () => {},
  handleCancelEditing: () => {}
});

const DynamicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarFieldsRegenKey, setSidebarFieldsRegenKey] = useState(Date.now());
  const spacerInsertedRef = useRef<any>();
  const currentDragFieldRef = useRef<any>();
  const currentDragOverCanvasIdRef = useRef<any>();
  const [activeSidebarField, setActiveSidebarField] = useState<any>();
  const [activeField, setActiveField] = useState<any>();
  const [isEditing, setEditing] = useState<boolean>(false);
  const [editedData, setEditedData] = useState<any>();

  const [data, updateData] = useImmer({
    rows: []
  });

  const { rows } = data;

  const handleCancelEditing = () => {
    setEditing(false);
    setEditedData(null);
  };
  return (
    <DynamicContext.Provider
      value={{
        rows,
        isEditing,
        editedData,
        sidebarFieldsRegenKey,
        activeSidebarField,
        activeField,
        spacerInsertedRef,
        currentDragFieldRef,
        currentDragOverCanvasIdRef,
        setSidebarFieldsRegenKey,
        setActiveSidebarField,
        setActiveField,
        updateData,
        setEditing,
        setEditedData,
        handleCancelEditing
      }}
    >
      {children}
    </DynamicContext.Provider>
  );
};

export { DynamicContext, DynamicProvider };
