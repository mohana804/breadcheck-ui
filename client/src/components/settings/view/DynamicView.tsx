import { useEffect, useState } from 'react';

import { EditOutlined } from '@ant-design/icons';
import { Col, Flex, Row, Tabs, Tag, theme as antTheme } from 'antd';
import { find } from 'lodash';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';

import {
  getElementMetadata,
  getPageManagerMetadata,
  getTemplateMetadata
} from '@/components/common/metadata/dynamic/setting';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import ModalDynamic from '@/components/common/modal/ModalDynamic';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Checkbox from '@/components/custom/Checkbox';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import { Text, Title } from '@/components/custom/Typography';
import { EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteDynamicLayoutByIdMutation,
  useGetAllDynamicLayoutQuery,
  useUpsertDynamicLayoutMutation
} from '@/redux/actions/dynamicAPI';
import { Mode } from '@/types/modal';
import { DynamicLayoutType } from '@/types/settings';

const CenterBox = styled(Flex)`
  height: 100%;
  align-items: center;
  justify-content: center;
`;

const DynamicView = () => {
  const router = useRouter();
  const { token } = antTheme.useToken();

  const [layoutType, setLayoutType] = useState<DynamicLayoutType>(DynamicLayoutType.General);
  const [rowData, setRowData] = useState<any[]>([]);
  const [modalState, setModalState] = useState<{ mode: Mode; data?: any }>();

  const {
    data: allDynamicLayout,
    isLoading: isLoadingAllDynamicLayout,
    refetch: refetchAllDynamicLayout
  } = useGetAllDynamicLayoutQuery({ page: 0, size: 10 }, { skip: layoutType !== DynamicLayoutType.PageManager });
  const [upsertDynamicLayout, { isLoading: upsertingDynamicLayout }] = useUpsertDynamicLayoutMutation();
  const [deleteDynamicLayout, { isLoading: deletingDynamicLayout }] = useDeleteDynamicLayoutByIdMutation();

  const layoutData: Record<DynamicLayoutType, () => any[]> = {
    [DynamicLayoutType.ElementManager]: () => [
      { name: 'Heading', timeUsage: '100 Times', status: true, objectType: 'Common', blockType: 'Text' }
    ],
    [DynamicLayoutType.TemplateManager]: () => [],
    [DynamicLayoutType.PageManager]: () => allDynamicLayout ?? [],
    [DynamicLayoutType.General]: () => [],
    [DynamicLayoutType.Advanced]: () => []
  };

  useEffect(() => {
    const dataFunction = layoutData[layoutType];
    if (dataFunction) {
      setRowData(dataFunction());
    } else {
      setRowData([]);
    }
    // eslint-disable-next-line
  }, [layoutType, allDynamicLayout, isLoadingAllDynamicLayout]);

  const handleClickEdit = () => {};

  const addSpaceBetweenWords = (input: string): string => {
    return input.split(/(?=[A-Z])/).join(' ');
  };

  const handleRefetch = () => {
    if (layoutType === DynamicLayoutType.PageManager) refetchAllDynamicLayout();
  };

  const handleSearchText = (val: string) => {
    setRowData(
      layoutData[layoutType]().filter((item: any) => (item.name || '').toLowerCase().includes(val.toLowerCase()))
    );
  };

  const handleView = (id: string) => {
    const found = find(rowData, (r) => r.id == id);
    router.push(`/dashboard/dynamic/${found?.id}`);
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    setModalState({ mode, data: id ? rowData.find((item: any) => item.id === id) : undefined });
  };

  const handleCloseModal = () => setModalState(undefined);

  const handleConfirmDelete = async () => {
    if (modalState?.mode == Mode.Delete) {
      const response: any = await deleteDynamicLayout({ id: modalState?.data?.id });
      dispatchResponseMessage({ response, entity: 'Dynamic Layout', name: response.data.name, type: 'delete' });
      handleRefetch();
      handleCloseModal();
    }
  };

  const handleSubmit = async (payload: any) => {
    if (payload) {
      const response: any = await upsertDynamicLayout({ ...payload });
      dispatchResponseMessage({ response, entity: 'Dynamic Layout', name: response.data.name, type: 'save' });
      handleRefetch();
      handleCloseModal();
    }
  };

  const allowUserCreateDynamicPages = true;

  const renderGeneralTab = () => (
    <>
      <Flex className="justify-between mt-2">
        <Title className="mb-3">Detail</Title>
        <Button icon={<EditOutlined />} type="link" onClick={handleClickEdit}>
          Edit
        </Button>
      </Flex>
      <Row className="p-2" style={{ background: token.colorFillQuaternary }}>
        <Col span={12}>
          <Flex vertical gap={4} align="flex-start">
            <Text level={1} style={{ color: token.colorTextDescription }}>
              Allow User to Create Dynamic Pages
            </Text>
            <Tag color={allowUserCreateDynamicPages ? 'success' : 'error'}>
              {allowUserCreateDynamicPages ? 'Yes' : 'No'}
            </Tag>
          </Flex>
        </Col>
        <Col span={12}>
          <Flex vertical gap={4} align="flex-start">
            <Text level={1} style={{ color: token.colorTextDescription }}>
              Dynamic Object Types
            </Text>
            {['Contract', 'Product', 'Account', 'Offer'].map((item) => (
              <Checkbox key={item} checked disabled>
                {item}
              </Checkbox>
            ))}
          </Flex>
        </Col>
      </Row>
    </>
  );

  const getMetadata = (type: DynamicLayoutType) => {
    switch (type) {
      case DynamicLayoutType.ElementManager:
        return getElementMetadata();
      case DynamicLayoutType.TemplateManager:
        return getTemplateMetadata();
      case DynamicLayoutType.PageManager:
        return getPageManagerMetadata();
      default:
        return [];
    }
  };

  const renderTableOrEmpty = (data: any[], emptyMessage: string, actionLabel: string, action: () => void) => {
    if (isLoadingAllDynamicLayout || upsertingDynamicLayout || deletingDynamicLayout) {
      return <Table loading={true} table={{ rowData: [], columnDefs: [] }} />;
    }

    if ((layoutData[layoutType]() || data)?.length === 0) {
      return (
        <CenterBox vertical>
          <Empty type="colorful" description={false} />
          <Text level={3}>{emptyMessage}</Text>
          <Text level={2} style={{ color: token.colorTextDescription }}>
            {layoutType === DynamicLayoutType.TemplateManager
              ? 'Add templates and reuse them across your website.'
              : 'Add pages and customize it with dynamic layout.'}
          </Text>
          <Button type="primary" size="large" onClick={action}>
            {actionLabel}
          </Button>
        </CenterBox>
      );
    }

    return (
      <Table
        loading={false}
        table={{
          rowData: data,
          columnDefs: mapTableColumns({
            fields: getMetadata(layoutType),
            onView: handleView,
            onEdit: (id: string) => handleOpenModal(Mode.Edit, id),
            onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
          })
        }}
        tableActionsProps={{
          objectName: EntityNames.Dynamic.elementManager,
          onFilter: () => {},
          onReload: handleRefetch,
          onSearchValueChange: handleSearchText,
          onCreate: () => handleOpenModal(Mode.Create)
        }}
      />
    );
  };

  return (
    <div className="h-[calc(100%-28px)]">
      <ModalDynamic
        loading={upsertingDynamicLayout}
        modalState={modalState?.mode !== Mode.Delete ? modalState : undefined}
        type={layoutType}
        onSubmit={handleSubmit}
        onCancel={handleCloseModal}
      />
      <ModalConfirm
        key="confirm-delete-dynamic-modal"
        loading={deletingDynamicLayout}
        type="Delete"
        open={modalState?.mode === Mode.Delete}
        name={modalState?.data?.name}
        entity="Dynamic Layout"
        onCancel={handleCloseModal}
        onConfirm={handleConfirmDelete}
      />
      <Tabs
        className="[&_.ant-tabs-nav]:m-0 mt-2"
        size="small"
        onChange={(key) => setLayoutType(key as DynamicLayoutType)}
        items={Object.keys(DynamicLayoutType).map((layout) => ({
          id: layout,
          key: layout,
          label: addSpaceBetweenWords(layout)
        }))}
      />
      {layoutType === DynamicLayoutType.General && renderGeneralTab()}
      {layoutType === DynamicLayoutType.ElementManager &&
        renderTableOrEmpty(rowData, 'No Elements Found', 'Add New Element', () => handleOpenModal(Mode.Create))}
      {layoutType === DynamicLayoutType.TemplateManager &&
        renderTableOrEmpty(rowData, 'Create Your First Template', 'Add New Template', () =>
          handleOpenModal(Mode.Create)
        )}
      {layoutType === DynamicLayoutType.PageManager &&
        renderTableOrEmpty(rowData, 'Create Your First Page', 'Add New Page', () => handleOpenModal(Mode.Create))}
    </div>
  );
};

export default DynamicView;
