'use client';

import React, { useEffect, useState } from 'react';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getPriceProfileMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';

type Props = {
  priceProfile: any;
  open: boolean;
  onClose: () => any;
};

const ViewScopeModal: React.FC<Props> = ({ ...props }) => {
  const { priceProfile, open, onClose } = props;
  const [allFields, setAllFields] = useState<any>([]);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceProfile,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const metadata: any[] = getPriceProfileMetadata(
        {
          entityDef: entityDefQuery?.data
        },
        true
      );
      // const customFlds = entityDefQuery?.data?.fieldDefinitions?.filter((i: any) => i?.fieldType === FieldTypes.custom);
      // setAllFields([...metadata, ...(customFlds ?? [])]);
      setAllFields(metadata);
    }
  }, [entityDefQuery]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={generateModalTitle(['Price Profile', 'View'])}
      footer={null}
      width={600}
      mask={false}
      maskClosable={true}
    >
      <Title className="mb-2">Scope</Title>
      <DetailRenderer
        items={allFields}
        numCols={3}
        objectDetail={priceProfile.data}
        selectionMap={selectOptionsQuery?.data}
      />
    </Modal>
  );
};

export default ViewScopeModal;
