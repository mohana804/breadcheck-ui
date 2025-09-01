import { createSlice } from '@reduxjs/toolkit';

import { WorkflowMode } from '@/types/workflow/workflow';

const approvalWorkflowSlice = createSlice({
  extraReducers: () => {},
  initialState: {
    isSaved: true,
    workflowMode: WorkflowMode.ViewMode,
    historyDetail: {}
  },
  name: 'approvalWorkflowSlice',
  reducers: {
    setWorkflowMode: (state, { payload }) => {
      state.workflowMode = payload;
    },
    setHistoryDetail: (state, { payload }) => {
      state.historyDetail = payload;
    },
    setIsSaved: (state, { payload }) => {
      state.isSaved = payload;
    }
  }
});

export const { setWorkflowMode, setHistoryDetail, setIsSaved } = approvalWorkflowSlice.actions;

export default approvalWorkflowSlice.reducer;
