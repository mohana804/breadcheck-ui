'use client';

import React from 'react';

import { Action, ThunkAction, configureStore, createListenerMiddleware } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';

import approvalWorkflowAPI from './actions/approvalWorkflowAPI';
import authAPI from './actions/authAPI';
import bagAPI from './actions/bagAPI';
import billingAPI from './actions/billingAPI';
import catalogAPI from './actions/catalog/catalogAPI';
import clauseGenerationAPI from './actions/clauseGenerationAPI';
import clmAPI from './actions/clmAPI';
import cpqAPI from './actions/cpqAPI';
import crmAPI from './actions/crmAPI';
import dynamicAPI from './actions/dynamicAPI';
import kvTagAPI from './actions/kvTagAPI';
import metabenchAPI from './actions/metabenchAPI';
import notificationsAPI from './actions/notificationsAPI';
import qPilotAPI from './actions/qPilotAPI';
import qSmartAPI from './actions/qSmartAPI';
import rasaAPI from './actions/rasaAPI';
import ratingAPI from './actions/ratingAPI';
import rbacAPI from './actions/rbacAPI';
import approvalAPI from './actions/setup/approvalAPI';
import attributeAPI from './actions/setup/attributeAPI';
import categoryAPI from './actions/setup/categoryAPI';
import priceBookItemAPI from './actions/setup/priceBookItemAPI';
import priceListItemAPI from './actions/setup/priceListItemAPI';
import productAPI from './actions/setup/productAPI';
import productAttributeGroupAPI from './actions/setup/productAttributeGroupAPI';
import setupAPI from './actions/setupAPI';
import tagAPI from './actions/tagAPI';
import templateAPI from './actions/templateAPI';
import workflowAPI from './actions/workflowAPI';
import approvalWorkflowSliceReducer from './silces/approval-workflow/approvalWorkflowSlice';
import authSliceReducer, { setIsUserLoggedOut } from './silces/auth/authSlice';
import dynamicSliceReducer from './silces/dynamic/dynamicSlice';
import workflowSliceReducer from './silces/workflow/workflowSlice';
import workshopSliceReducer from './silces/workshop/workshopSlice';

const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  actionCreator: setIsUserLoggedOut,
  effect: async (action, listenerApi) => {
    if (action.payload === true) {
      listenerApi.dispatch(authAPI.util.resetApiState());
      listenerApi.dispatch(approvalAPI.util.resetApiState());
      listenerApi.dispatch(attributeAPI.util.resetApiState());
      listenerApi.dispatch(bagAPI.util.resetApiState());
      listenerApi.dispatch(catalogAPI.util.resetApiState());
      listenerApi.dispatch(categoryAPI.util.resetApiState());
      listenerApi.dispatch(clmAPI.util.resetApiState());
      listenerApi.dispatch(clauseGenerationAPI.util.resetApiState());
      listenerApi.dispatch(cpqAPI.util.resetApiState());
      listenerApi.dispatch(crmAPI.util.resetApiState());
      listenerApi.dispatch(metabenchAPI.util.resetApiState());
      listenerApi.dispatch(priceListItemAPI.util.resetApiState());
      listenerApi.dispatch(setupAPI.util.resetApiState());
      listenerApi.dispatch(priceBookItemAPI.util.resetApiState());
      listenerApi.dispatch(productAPI.util.resetApiState());
      listenerApi.dispatch(productAttributeGroupAPI.util.resetApiState());
      listenerApi.dispatch(qSmartAPI.util.resetApiState());
      listenerApi.dispatch(ratingAPI.util.resetApiState());
      listenerApi.dispatch(rbacAPI.util.resetApiState());
      listenerApi.dispatch(tagAPI.util.resetApiState());
      listenerApi.dispatch(kvTagAPI.util.resetApiState());
      listenerApi.dispatch(templateAPI.util.resetApiState());
      listenerApi.dispatch(qPilotAPI.util.resetApiState());
      listenerApi.dispatch(rasaAPI.util.resetApiState());
      listenerApi.dispatch(workflowAPI.util.resetApiState());
      listenerApi.dispatch(approvalWorkflowAPI.util.resetApiState());
      listenerApi.dispatch(dynamicAPI.util.resetApiState());
      listenerApi.dispatch(billingAPI.util.resetApiState());
      listenerApi.dispatch(notificationsAPI.util.resetApiState());
    }
  }
});

export const store = configureStore({
  reducer: {
    [approvalAPI.reducerPath]: approvalAPI.reducer,
    [attributeAPI.reducerPath]: attributeAPI.reducer,
    [authAPI.reducerPath]: authAPI.reducer,
    [bagAPI.reducerPath]: bagAPI.reducer,
    [catalogAPI.reducerPath]: catalogAPI.reducer,
    [categoryAPI.reducerPath]: categoryAPI.reducer,
    [clmAPI.reducerPath]: clmAPI.reducer,
    [clauseGenerationAPI.reducerPath]: clauseGenerationAPI.reducer,
    [cpqAPI.reducerPath]: cpqAPI.reducer,
    [crmAPI.reducerPath]: crmAPI.reducer,
    [metabenchAPI.reducerPath]: metabenchAPI.reducer,
    [priceListItemAPI.reducerPath]: priceListItemAPI.reducer,
    [setupAPI.reducerPath]: setupAPI.reducer,
    [priceBookItemAPI.reducerPath]: priceBookItemAPI.reducer,
    [productAPI.reducerPath]: productAPI.reducer,
    [productAttributeGroupAPI.reducerPath]: productAttributeGroupAPI.reducer,
    [qSmartAPI.reducerPath]: qSmartAPI.reducer,
    [ratingAPI.reducerPath]: ratingAPI.reducer,
    [rbacAPI.reducerPath]: rbacAPI.reducer,
    [tagAPI.reducerPath]: tagAPI.reducer,
    [kvTagAPI.reducerPath]: kvTagAPI.reducer,
    [templateAPI.reducerPath]: templateAPI.reducer,
    [qPilotAPI.reducerPath]: qPilotAPI.reducer,
    [rasaAPI.reducerPath]: rasaAPI.reducer,
    [workflowAPI.reducerPath]: workflowAPI.reducer,
    [approvalWorkflowAPI.reducerPath]: approvalWorkflowAPI.reducer,
    [dynamicAPI.reducerPath]: dynamicAPI.reducer,
    [billingAPI.reducerPath]: billingAPI.reducer,
    [notificationsAPI.reducerPath]: notificationsAPI.reducer,
    auth: authSliceReducer,
    workshop: workshopSliceReducer,
    workflow: workflowSliceReducer,
    approvalWorkflow: approvalWorkflowSliceReducer,
    dynamic: dynamicSliceReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false
    })
      .prepend(listenerMiddleware.middleware)
      .concat(
        approvalAPI.middleware,
        attributeAPI.middleware,
        authAPI.middleware,
        bagAPI.middleware,
        catalogAPI.middleware,
        categoryAPI.middleware,
        clauseGenerationAPI.middleware,
        clmAPI.middleware,
        cpqAPI.middleware,
        crmAPI.middleware,
        metabenchAPI.middleware,
        priceListItemAPI.middleware,
        productAPI.middleware,
        productAttributeGroupAPI.middleware,
        qPilotAPI.middleware,
        qSmartAPI.middleware,
        rbacAPI.middleware,
        tagAPI.middleware,
        kvTagAPI.middleware,
        templateAPI.middleware,
        rasaAPI.middleware,
        workflowAPI.middleware,
        dynamicAPI.middleware,
        billingAPI.middleware,
        notificationsAPI.middleware,
        ratingAPI.middleware
      )
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, Action<string>>;

const ReduxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <Provider store={store}>{children}</Provider>;
};

export default ReduxProvider;
