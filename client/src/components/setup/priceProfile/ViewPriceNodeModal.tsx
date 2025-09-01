'use client';
import React, { useEffect, useState } from 'react';

import { Flex, theme } from 'antd';
import { filter, isEmpty } from 'lodash';

import { getListPriceMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { Text, Title } from '@/components/custom/Typography';
import { modalStyle } from '@/components/workflow/custom/ModalStyle';
import { ApiPathNames } from '@/constants/entity';
import {
  useGetAllContractsQuery,
  useGetAllCrmObjectsQuery,
  useGetAllSetupObjectsQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { crm_types } from '@/types/api';

import DetailRenderer, { DetailRendererItem } from './DetailRenderer';

type Props = {
  editedData?: any;
  priceProfile?: any;
  open: boolean;
  onClose: () => any;
};

const ViewPriceNodeModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, priceProfile, open, onClose } = props;
  const { token } = theme.useToken();

  const [allFields, setAllFields] = useState<any>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const allContractsQuery = useGetAllContractsQuery({ page: 0, size: 999 });
  const allAccountsQuery: any = useGetAllCrmObjectsQuery({ type: crm_types.accounts, page: 0, size: 999 });
  const allProfilesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.priceProfile });

  const getScopeValues = (scope: string) => {
    switch (scope) {
      case 'contract':
        return allContractsQuery;
      case 'account':
        return allAccountsQuery;
    }
  };
  useEffect(() => {
    if (allContractsQuery.isSuccess || selectOptionsQuery.isSuccess) {
      const metadata = getListPriceMetadata(
        editedData?.data,
        selectOptionsQuery.data,
        getScopeValues(editedData?.data?.scope),
        priceProfile?.data?.type,
        filter(allProfilesQuery.data, (p: any) => p.isStandard && p.type === 'price')?.[0]
      );
      const editFields = filter(metadata, (e: any) => e?.isEditable && e?.isViewable);
      setAllFields(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allContractsQuery, editedData, selectOptionsQuery]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={generateModalTitle(['Price Profile', 'View'])}
      footer={null}
      width={600}
      style={modalStyle}
      mask={false}
      maskClosable={true}
    >
      <Title className="mb-2">Info</Title>
      <DetailRenderer
        items={allFields}
        numCols={2}
        objectDetail={editedData?.data}
        selectionMap={selectOptionsQuery?.data}
      />
      {isEmpty(editedData?.data?.priceProfileRecipes) && (
        <>
          <Title className="my-2">Price Recipe Configuration</Title>
          <Flex vertical className="gap-2 h-[240px] overflow-y-auto">
            {editedData?.data?.priceProfileRecipes?.map((item: any) => (
              <Flex
                key={Math.random()}
                className="p-4 rounded-lg gap-2"
                style={{ border: `1px solid ${token.colorBorder}` }}
              >
                <DetailRendererItem vertical>
                  <Text level={1} style={{ color: token.colorTextLabel }}>
                    Price Setting
                  </Text>
                  <Text ellipsis>{item.priceSetting}</Text>
                </DetailRendererItem>
                <DetailRendererItem vertical>
                  <Text level={1} style={{ color: token.colorTextLabel }}>
                    Price Type
                  </Text>
                  <Text ellipsis>{item.priceType}</Text>
                </DetailRendererItem>
              </Flex>
            ))}
          </Flex>
        </>
      )}
    </Modal>
  );
};

export default ViewPriceNodeModal;
