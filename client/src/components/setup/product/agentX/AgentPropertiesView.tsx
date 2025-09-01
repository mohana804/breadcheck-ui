import React, { useEffect, useState } from 'react';

import { Button, Flex } from 'antd';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getAgentPropertiesMetadata } from '@/components/common/metadata/setup/agentProperties';
import Empty from '@/components/custom/Empty';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { useGetSetupObjectQuery } from '@/redux/actions';
import { IPriceListItem } from '@/types/setup';
import { IAgentProperties } from '@/types/setup/agentProperties';

import AgentPropertiesModal from '../../agentProperties/AgentPropertiesModal';

type Props = {
  priceListItem: IPriceListItem;
};

const AgentPropertiesView: React.FC<Props> = ({ priceListItem }) => {
  const [openModal, setOpenModal] = useState(false);
  const [agentProperties, setAgentProperties] = useState<IAgentProperties>();

  const agentPropertiesQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.agentProperties_by_pliId}/${priceListItem.id}`
  });

  useEffect(() => {
    if (agentPropertiesQuery.data) {
      setAgentProperties(agentPropertiesQuery.data[0]);
    }
  }, [agentPropertiesQuery.data]);

  return (
    <>
      {openModal && (
        <AgentPropertiesModal
          editedData={agentProperties}
          onCancel={() => setOpenModal(false)}
          priceListItem={priceListItem}
          onRefetch={agentPropertiesQuery.refetch}
        />
      )}
      <Flex className="items-center justify-between">
        <Title className="mb-3">Agent Properties</Title>
        <Button onClick={() => setOpenModal(true)}>{agentProperties ? 'Edit' : 'Add'}</Button>
      </Flex>
      {agentProperties ? (
        <DetailRenderer items={getAgentPropertiesMetadata({})} objectDetail={agentProperties} selectionMap={{}} />
      ) : (
        <Empty />
      )}
    </>
  );
};

export default AgentPropertiesView;
