import { createSlice } from '@reduxjs/toolkit';

const workshopSlice = createSlice({
  extraReducers: () => {},
  initialState: {
    isOpenRasaModal: false,
    workshopTab: ''
  },
  name: 'workshopSlice',
  reducers: {
    setIsOpenRasaModal: (state, { payload }) => {
      state.isOpenRasaModal = payload;
    },
    setWorkshopTab: (state, { payload }) => {
      state.workshopTab = payload.replaceAll('#', '');
    }
  }
});

export const { setIsOpenRasaModal, setWorkshopTab } = workshopSlice.actions;

export default workshopSlice.reducer;
