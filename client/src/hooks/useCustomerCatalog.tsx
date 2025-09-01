import { useEffect, useState } from 'react';

import { ApiPathNames } from '@/constants/entity';
import { useGetAllCatalogsWithProductsApiQuery } from '@/redux/actions';

const useCustomerCatalog = () => {
  const [allCustomerCatalogs, setAllCustomerCatalogs] = useState<any>([]);

  const {
    data: allCatalogsQuery,
    isError,
    isFetching,
    isSuccess,
    refetch
  } = useGetAllCatalogsWithProductsApiQuery({ pathName: ApiPathNames.Catalog.catalog });

  useEffect(() => {
    setAllCustomerCatalogs(allCatalogsQuery);
  }, [allCatalogsQuery]);

  return {
    allCustomerCatalogs,
    refetch: () => {
      refetch();
    },
    isError: isError,
    isFetching: isFetching,
    isSuccess: isSuccess
  };
};

export default useCustomerCatalog;
