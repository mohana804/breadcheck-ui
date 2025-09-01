import { fetchBaseQuery, retry } from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';
import { isEmpty } from 'lodash';

import { dispatchResponseMessage } from '@/helpers/common/api';
import { getLocalStorage, setLocalStorage } from '@/utils/localStorage';

const auth_uri = process.env.NEXT_PUBLIC_AUTH_URI;
const mutex = new Mutex();

const staggeredBaseQueryWithBailOut = (baseURL) =>
  retry(
    async (args, api, extraOptions) => {
      const { setIsUserLoggedOut } = await import('@/redux/silces/auth/authSlice');
      const { api_statuses } = await import('@/types/api');
      const isRedisEnabled = getLocalStorage('isRedisEnabled');
      const accessToken = getLocalStorage('accessToken');
      const refreshToken = getLocalStorage('refreshToken');

      // only below calls are allowed without token
      const allowCallWithoutToken =
        args?.url?.includes('/login') ||
        args?.url?.includes('/register') ||
        args?.url?.includes('/forgot-password-request') ||
        args?.url?.includes('/token/validate') ||
        args?.url?.includes('/reset-password') ||
        args?.url?.includes('/request-new-link');

      if (!allowCallWithoutToken && !accessToken) {
        return;
      }

      const baseQuery = fetchBaseQuery({
        baseUrl: baseURL,
        prepareHeaders: (headers) => {
          if (getLocalStorage('accessToken')) {
            headers.set('authorization', `Bearer ${getLocalStorage('accessToken')}`);
          }
          //skipping auth token for below urls
          if (args?.url?.includes('/request-new-link')) {
            headers.delete('authorization');
          }
          return headers;
        }
      });

      // wait until the mutex is available without locking it
      await mutex.waitForUnlock();

      // step 1: call Redis: if redis flag is ON and fromRedis flag is true
      let queryResponse = await baseQuery(
        {
          ...args,
          // args?.url??args:: for direct dispatch calls, only url is there and args object won't be there
          url: isRedisEnabled === 'true' && args?.fromRedis ? args?.redisUrl : (args?.url ?? args)
        },
        { ...api },
        extraOptions
      );

      // step 2: if Redis call fails: fetch data from original DB API
      if (isRedisEnabled === 'true' && args?.fromRedis && queryResponse?.error) {
        queryResponse = await baseQuery({ ...args, url: args?.url ?? args }, { ...api }, extraOptions);
      }
      if (queryResponse?.error) {
        console.error({ queryResponse });
      }

      // because we know successive re-retries would be redundant
      if (
        queryResponse?.error?.status === 500 ||
        queryResponse?.error?.status === 503 ||
        queryResponse?.error?.status === 504 ||
        (!isEmpty(queryResponse?.error) && queryResponse?.error?.status !== 401 && !accessToken && !refreshToken)
      ) {
        retry.fail(queryResponse?.error);
      }

      // step 3: if both redis and api calls fail and is 401
      if (
        (queryResponse?.error && queryResponse?.error?.status === 401) ||
        (!allowCallWithoutToken && !accessToken && refreshToken)
      ) {
        // try to get a new token
        // checking whether the mutex is locked
        if (!mutex.isLocked()) {
          const release = await mutex.acquire();
          try {
            console.log({ auth_uri });
            console.log({ refreshToken });
            const refreshTokenResp = await baseQuery(
              {
                body: { refreshToken },
                method: 'POST',
                url: `${auth_uri}/auth/access-token/refresh`
              },
              { ...api },
              extraOptions
            );
            console.log({ refreshTokenResp });

            if (refreshTokenResp?.error || refreshTokenResp?.data?.status?.toLowerCase() === api_statuses.failure) {
              // need to figure to dispatch this
              setIsUserLoggedOut(true);
              dispatchResponseMessage({
                response: '',
                entity: 'Token',
                messageType: 'error',
                name: '',
                errorMessage: <>{`Fetch refresh token failed: , ${refreshTokenResp?.error}`}</>
              });
            }

            if (refreshTokenResp?.data && refreshTokenResp?.data?.status?.toLowerCase() === api_statuses.success) {
              const { accessToken, refreshToken } = refreshTokenResp.data.data;
              setLocalStorage('accessToken', accessToken);
              setLocalStorage('refreshToken', refreshToken);
              queryResponse = await baseQuery({ ...args, body: { ...args?.body } }, api, extraOptions);
            }
          } finally {
            // release must be called once the mutex should be released again.
            release();
          }
        }
      }
      let _response = {};
      if (queryResponse?.error) {
        _response = { error: { ...queryResponse?.error, statusCode: queryResponse?.meta?.response?.status } };
      }
      if (queryResponse?.data) {
        _response = { data: { ...queryResponse?.data, statusCode: queryResponse?.meta?.response?.status } };
      }
      return _response;
    },
    {
      maxRetries: 1
    }
  );

export default staggeredBaseQueryWithBailOut;
