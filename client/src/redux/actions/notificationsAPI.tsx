import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const notifications_url = process.env.NEXT_PUBLIC_NOTIFICATIONS_URI;

const notificationsAPI = createApi({
  reducerPath: 'notificationsAPI',
  baseQuery: staggeredBaseQueryWithBailOut(notifications_url),
  endpoints: (build) => ({
    getAllNotificationsObjects: build.query({
      keepUnusedDataFor: 3600,
      query: ({ pathName }) => ({ url: `${notifications_url}/${pathName}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    getNotificationsObjectById: build.query({
      query: ({ id, pathName }) => ({ url: `${notifications_url}/${pathName}/${id}` }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    }),
    deleteNotificationsObjectById: build.mutation({
      query: ({ id, pathName }) => ({
        method: 'DELETE',
        url: `${notifications_url}/${pathName}/${id}`
      })
    }),
    upsertNotificationsObject: build.mutation({
      query: ({ pathName, payload }) => ({
        body: payload,
        method: 'POST',
        url: `${notifications_url}/${pathName}`
      })
    }),
    getNotificationObject: build.query({
      query: ({ pathName }) => ({
        fromRedis: true,
        url: `${notifications_url}/${pathName}`
      }),
      transformResponse: (response: any) => {
        return response?.data;
      }
    })
  })
});

export const {
  useGetAllNotificationsObjectsQuery,
  useGetNotificationsObjectByIdQuery,
  useDeleteNotificationsObjectByIdMutation,
  useUpsertNotificationsObjectMutation,
  useGetNotificationObjectQuery
} = notificationsAPI;

export default notificationsAPI;
