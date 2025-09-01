import { createSlice } from '@reduxjs/toolkit';

import authAPI from '@/redux/actions/authAPI';

const authenticationSlice = createSlice({
  extraReducers: (builder) => {
    builder.addMatcher(authAPI?.endpoints?.refreshToken?.matchFulfilled, (state) => {
      // console.log("refreshToken payload:: ", payload);
      state.isUserLoggedOut = true;
    });
  },
  initialState: {
    isUserAuthenticated: false,
    isUserLoggedOut: false,
    loggedInUser: {
      id: '',
      email: '',
      name: '',
      roles: []
    }
  },
  name: 'authenticationSlice',
  reducers: {
    setGoogleOAuthResponse: (state, { payload }) => {
      const loggedIn = payload ? true : false;
      state.isUserAuthenticated = loggedIn;
      state.userAccessMap = {
        tokenId: payload.tokenId,
        ...payload.profileObj
      };
    },
    setIsUserAuthenticated: (state, { payload }) => {
      state.isUserAuthenticated = payload;
    },
    setIsUserLoggedOut: (state, { payload }) => {
      state.isUserLoggedOut = payload;
    },
    setLoggedInUser: (state, { payload }) => {
      state.loggedInUser = payload;
    }
  }
});

export const { setIsUserAuthenticated, setIsUserLoggedOut, setLoggedInUser, setGoogleOAuthResponse } =
  authenticationSlice.actions;

export default authenticationSlice.reducer;
