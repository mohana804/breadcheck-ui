import { createSlice } from '@reduxjs/toolkit';

import { WorkflowMode } from '@/types/workflow/workflow';

const workflowSlice = createSlice({
  extraReducers: () => {},
  initialState: {
    isSaved: true,
    workflowMode: WorkflowMode.ViewMode,
    historyDetail: {},
    objectType: null
  },
  name: 'workflowSlice',
  reducers: {
    setWorkflowMode: (state, { payload }) => {
      state.workflowMode = payload;
    },
    setHistoryDetail: (state, { payload }) => {
      state.historyDetail = payload;
    },
    setIsSaved: (state, { payload }) => {
      state.isSaved = payload;
    },
    setObjectType: (state, { payload }) => {
      state.objectType = payload;
    }
  }
});

export const { setWorkflowMode, setHistoryDetail, setIsSaved, setObjectType } = workflowSlice.actions;

export default workflowSlice.reducer;
