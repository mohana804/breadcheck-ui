import { createApi } from '@reduxjs/toolkit/query/react';

import staggeredBaseQueryWithBailOut from './retryAPI';

const admin_setup_uri = process.env.NEXT_PUBLIC_ADMIN_SETUP_API_URI;

const kvTagAPI = createApi({
  baseQuery: staggeredBaseQueryWithBailOut(admin_setup_uri),
  endpoints: (build) => ({
    getAllKvTags: build.query({
      query: () => ({
        url: `${admin_setup_uri}/kvtags?page=0&size=999`
      }),
      transformResponse: (response: any) => response?.data
    })
  }),
  keepUnusedDataFor: 3600,
  reducerPath: 'kvTagAPI',
  refetchOnReconnect: true,
  tagTypes: ['TAG']
});
export const { useGetAllKvTagsQuery } = kvTagAPI;

export default kvTagAPI;
