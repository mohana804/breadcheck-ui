'use client';
import React, { useState } from 'react';

import { InfoOutlined } from '@ant-design/icons';
import { Col, Flex, Row } from 'antd';
import { find, isEmpty, map, uniqueId } from 'lodash';
import { useRouter } from 'next/navigation';

import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { Text } from '@/components/custom/Typography';
import CommonSetupListPage from '@/components/setup/CommonSetupListPage';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useCloneSetupObjectMutation, useGetSetupObjectQuery } from '@/redux/actions';
import { SetupRenderType } from '@/types/setup';

const PriceRecipePage: React.FC = () => {
  const router = useRouter();

  const [openCloneModal, setOpenCloneModal] = useState<boolean>(false);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);

  const allRecipesQuery = useGetSetupObjectQuery({ pathName: `${ApiPathNames.Setup.priceRecipe}?isActive=true` });
  const [cloneRecipe] = useCloneSetupObjectMutation();

  const handleOpenCloneModal = (id: string) => {
    const found = find(allRecipesQuery.data, (item) => item?.id === id);
    if (found) {
      setOpenCloneModal(true);
      setSelectedRecipe(found);
    }
  };

  const handleCloneSubmit = async () => {
    const response: any = await cloneRecipe({
      model: selectedRecipe?.model,
      pathName: `${ApiPathNames.Setup.priceRecipe_clone}/${selectedRecipe?.id}`
    });
    const isSuccess = dispatchResponseMessage({
      entity: 'Clone Price Recipe',
      response,
      successMessage: (
        <>
          Recipe <b>{selectedRecipe?.name}</b> has been cloned successfully.
        </>
      ),
      errorMessage: (
        <>
          Clone Recipe <b>{selectedRecipe?.name}</b> failed.
        </>
      )
    });
    if (isSuccess) {
      allRecipesQuery.refetch();
      setOpenCloneModal(false);
      router.push(`priceRecipe/${response?.data?.id}?modal=true`);
    }
  };

  return (
    <>
      {openCloneModal && (
        <ModalConfirm
          type="Clone"
          open={openCloneModal}
          name={selectedRecipe.name}
          entity="Product"
          onCancel={() => setOpenCloneModal(false)}
          onConfirm={handleCloneSubmit}
        />
      )}
      <CommonSetupListPage
        // allDataQuery={allRecipesQuery}
        renderType={SetupRenderType.PriceRecipe}
        routeName={RouteNames.Setup.priceRecipe}
        entityName={EntityNames.Setup.priceRecipe}
        disablePermission
        rowActions={{
          onClone: (id: string) => handleOpenCloneModal(id),
          customActions: (data: any) => [
            {
              tooltipProps: {
                rootClassName: 'tooltip-range-data',
                align: {
                  offset: ['-35%', -10],
                  overflow: { adjustX: true, adjustY: true }
                },

                title: (
                  <Flex vertical className="w-full px-2" gap={4}>
                    {map(data?.range?.recipeRangeTierDTOs, (item) => (
                      <Row key={uniqueId()}>
                        <Col span={4}>
                          <Text>{item?.startTier}</Text>
                        </Col>
                        <Col span={4}>
                          <Text>{item?.endTier}</Text>
                        </Col>
                        <Col span={6}>
                          <Text>{item?.applicationType}</Text>
                        </Col>
                        <Col span={6}>
                          <Text>{item?.pricingStrategy}</Text>
                        </Col>
                        <Col span={4}>
                          <Text>{item?.applicationValue}</Text>
                        </Col>
                      </Row>
                    ))}
                  </Flex>
                )
              },
              buttonProps: { icon: <InfoOutlined /> },
              hide: isEmpty(data.range?.recipeRangeTierDTOs)
            }
          ]
        }}
      />
    </>
  );
};

export default PriceRecipePage;
