'use client';

import React, { useState } from 'react';

import { DeleteOutlined, EditOutlined, EllipsisOutlined, ExportOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Dropdown, Flex, Tag, Tooltip, Typography } from 'antd';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import Loading from '@/components/common/loading/Loading';
import RelatedEntityTag from '@/components/common/table/RelatedEntityTag';
import Empty from '@/components/custom/Empty';
import { EntityNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import useCatalog from '@/hooks/useCatalog';
import usePermissions from '@/hooks/usePermissions';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { IContract, MinimalContract } from '@/types/clm';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { mapSelectionValue } from '@/utils/selection';

const { Text } = Typography;

interface ModalState {
  mode: Mode;
  data?: any;
  initialValues?: any;
  title?: string;
  entity: ClmRenderType;
  activeStep?: string;
}

type Props = {
  fetching: boolean;
  rowData: MinimalContract[] | IContract[];
  setModalState: React.Dispatch<React.SetStateAction<ModalState | undefined>>;
};

const Container = styled(Flex)`
  height: 100%;
  gap: 16px;
  padding: 16px;
  background: var(--Color-Neutral-Fill-colorFillQuaternary, rgba(0, 0, 0, 0.02));
  overflow: auto;
  flex-wrap: wrap;
  justify-content: center;
`;

const Card = styled('div')`
  display: flex;
  // height: 170px;
  width: 300px;
  padding: 16px;
  align-items: center;
  flex-direction: column;
  gap: 16px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: ${(props) => props.theme.antd.colorBackgroundBotChat};
  font-weight: 400;
  box-shadow: ${(props) => props.theme.antd.colorBoxShadowChat};

  .actions {
    display: none;
  }

  &:hover,
  &:active,
  &:focus {
    background: ${(props) => props.theme.antd.colorPrimaryBg};
    border: 1px solid ${(props) => props.theme.antd.colorPrimary};
    box-shadow: ${(props) => props.theme.antd.colorBoxShadowIconExpand};
    cursor: pointer;
    .actions {
      display: block;
    }
  }
`;

const TextBox = styled('p')`
  color: ${(props) => props.theme.antd.colorTextDescription};
  font-size: 14px;
  line-height: 22px;
`;

const TextBox1 = styled(TextBox)`
  color: #000000e0;
`;

const TextStyled = styled(Text)`
  color: ${(props) => props.theme.antd.colorPrimary};
  font-size: 16px;
  line-height: 24px;
`;

const MetaDetail = styled('div')`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  align-self: stretch;
  svg {
    width: 16px;
    height: 16px;
    color: #fa8c16;
  }
`;

const CenterBox = styled(Flex)`
  height: calc(100vh - 450px);
  align-items: center;
  justify-content: center;
`;

const ContractCards = ({ rowData, fetching, setModalState }: Props) => {
  const router = useRouter();
  const { entityPermission } = usePermissions(EntityNames.Clm.contract);
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const { setContractId } = useCatalog();
  const [selectedCard, setSelectedCard] = useState<MinimalContract | IContract | undefined>();

  const items = [
    {
      key: `view ${new Date().getTime()}`,
      label: <TextBox1>View</TextBox1>,
      icon: <EyeOutlined className="text-[16px]" />,
      onClick: () => {
        if (selectedCard?.id) {
          router.push(`contract/${selectedCard.id}`);
        }
      }
    },
    {
      key: `edit ${new Date().getTime()}`,
      label: <TextBox1>Edit</TextBox1>,
      icon: <EditOutlined className="text-[16px]" />,
      onClick: () => handleOpenModal(Mode.Edit),
      className: !entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) ? 'hidden' : ''
    },
    {
      key: `delete ${new Date().getTime()}`,
      label: <TextBox1>Delete</TextBox1>,
      icon: <DeleteOutlined className="text-[16px]" />,
      onClick: () => handleOpenModal(Mode.Delete),
      className: !entityPermission?.permissionTypes?.includes(PermissionType.DELETE) ? 'hidden' : ''
    }
  ];

  const handleOpenModal = (type: Mode) => {
    const editedContract = rowData.find((item) => item.id === selectedCard?.id);
    if (editedContract) {
      setContractId(editedContract.id);
      setModalState({
        mode: type,
        data: editedContract,
        entity: ClmRenderType.Contract,
        initialValues: {
          type: editedContract.type,
          typeDisplayName: editedContract.type
        },
        activeStep: type === Mode.Edit ? 'Contract Details' : undefined
      });
    }
  };

  return (
    <>
      {fetching ? (
        <CenterBox>
          <Loading />
        </CenterBox>
      ) : rowData && rowData?.length > 0 ? (
        <Container>
          {rowData.map((row) => (
            <Tooltip title={row.name} key={row.id}>
              <Card onMouseOver={() => setSelectedCard(row)} onMouseLeave={() => setSelectedCard(undefined)}>
                <div className="flex flex-col justify-center items-start gap-2 flex-1">
                  <Flex>
                    <TextStyled ellipsis className="w-[230px]">
                      {row.name}
                    </TextStyled>
                    <Dropdown menu={{ items: items }} trigger={['click', 'hover']} key={items.length}>
                      <Button type="text" icon={<EllipsisOutlined />} />
                    </Dropdown>
                  </Flex>
                  <TextBox>{`#${row.contractNumber}`}</TextBox>
                  <Tag color={'orange'} className="text-xs">
                    {mapSelectionValue(selectOptionsQuery?.data, row['status'] as string)}
                  </Tag>
                  <Flex className="justify-between w-full">
                    <RelatedEntityTag
                      id={row['accountId'] as string}
                      name={row['accountName'] ?? 'N/A'}
                      type={'accounts'}
                    />
                    <MetaDetail>
                      <ExportOutlined />
                      <TextBox>{row.externalContractNumber ? `#${row.externalContractNumber}` : '-'}</TextBox>
                    </MetaDetail>
                  </Flex>
                </div>
              </Card>
            </Tooltip>
          ))}
        </Container>
      ) : (
        <CenterBox>
          <Empty type="colorful" />
        </CenterBox>
      )}
    </>
  );
};

export default ContractCards;
