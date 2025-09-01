import React from 'react';

import { Button, Divider, Flex } from 'antd';
import { filter, includes } from 'lodash';

import Loading from '@/components/common/loading/Loading';
import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useCatalog from '@/hooks/useCatalog';
import { useExecuteSGRecipesMutation, useGetCustomSummaryGroupsByConfigIdMutation } from '@/redux/actions';

type Props = {
  configId: any;
  quoteId: any;
  isLoading: boolean;
  priceRecipes: any;
};

const PriceRecipesTable: React.FC<Props> = ({ configId, quoteId, isLoading, priceRecipes }) => {
  const [executeSGRecipes, { isLoading: executingSGRecipes }] = useExecuteSGRecipesMutation();
  const { refetchBagData } = useCatalog();
  const [getSummaryGrps, { isLoading: isCustomSummaryLoading }] = useGetCustomSummaryGroupsByConfigIdMutation();

  const getFields = () => {
    const fields = getPriceRecipeMetadata({});
    fields.push({
      cellClass: 'cell',
      name: 'appliedOn',
      hide: false,
      isEditable: true,
      isViewable: true,
      label: 'Applied On'
      //minWidth: 320
    });
    return filter(fields, (i: any) => !includes(['displayName', 'profileType', 'scope', 'priceType'], i.name));
  };

  const onSyncClick = async () => {
    const response: any = await executeSGRecipes({ configId, quoteId });
    dispatchResponseMessage({
      entity: 'Price Recipe',
      response,
      successMessage: <>Fetched Price Recipes successfully.</>,
      errorMessage: <>Fetching Price Recipes failed.</>
    });
    refetchBagData?.();
    await getSummaryGrps({ configId, quoteId });
  };

  return (
    <>
      <Divider style={{ margin: '1rem 0' }} />
      <Flex justify="space-between">
        <div className="flex-1">
          <Title>Price Recipes</Title>
        </div>
        <div>
          <Button
            type="primary"
            size="small"
            style={{ width: '100%', fontSize: '12px' }}
            loading={isLoading}
            onClick={onSyncClick}
            className="m-0"
            htmlType="button"
          >
            Execute Recipes
          </Button>
        </div>
      </Flex>
      <div className="flex-1 h-full">
        {(executingSGRecipes || isCustomSummaryLoading) && <Loading />}
        <Table
          loading={isLoading}
          table={{
            rowData: priceRecipes,
            columnDefs: mapTableColumns({ fields: getFields() })
          }}
        />
      </div>
    </>
  );
};

export default PriceRecipesTable;
