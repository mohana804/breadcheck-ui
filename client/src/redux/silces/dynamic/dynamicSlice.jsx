import { createSlice } from '@reduxjs/toolkit';

const dynamicSlice = createSlice({
  extraReducers: () => {},
  initialState: {
    dataDynamicLayout: [],
    isDynamicView: false,
    isShowSettings: false,
    isShowElements: false,
    isPreview: false,
    isNavigator: false,
    hasContract: false,
    dataGeneral: {
      title: 'Contract Introduction Page',
      hidePageTitle: false,
      status: 'draft',
      pageLayout: 'default',
      alignment: 'text-left',
      typography: undefined
    }
  },
  name: 'dynamicSlice',
  reducers: {
    setDataDynamicLayout: (state, { payload }) => {
      state.dataDynamicLayout = payload;
    },
    setIsDynamicView: (state, { payload }) => {
      state.isDynamicView = payload;
    },
    setIsShowSettings: (state, { payload }) => {
      state.isShowSettings = payload;
    },
    setIsShowElements: (state, { payload }) => {
      state.isShowElements = payload;
    },
    setIsPreview: (state, { payload }) => {
      state.isPreview = payload;
    },
    setIsNavigator: (state, { payload }) => {
      state.isNavigator = payload;
    },
    setHasContract: (state, { payload }) => {
      state.hasContract = payload;
    },
    setDataGeneral: (state, { payload }) => {
      state.dataGeneral = payload;
    }
  }
});

export const {
  setDataDynamicLayout,
  setIsDynamicView,
  setIsShowSettings,
  setIsShowElements,
  setIsPreview,
  setIsNavigator,
  setHasContract,
  setDataGeneral
} = dynamicSlice.actions;

export default dynamicSlice.reducer;
