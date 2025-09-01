'use client';
import React, { useCallback, useEffect, useState } from 'react';

import { MessageOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, message } from 'antd';
import { find, isEmpty, map } from 'lodash';
import { useRouter } from 'next/navigation';

import ImportTable from '@/components/catalog/import/ImportTable';
import ErrorResult from '@/components/common/ErrorResult';
import Loading from '@/components/common/loading/Loading';
import { getQuoteMetadata } from '@/components/common/metadata/pricing/quote.metadata';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import CloneQuoteModal from '@/components/cpq/quote/modal/CloneQuoteModal';
import QuoteAIModal from '@/components/cpq/quote/modal/QuoteAIModal';
import QuoteLayout from '@/components/cpq/quote/QuoteLayout';
import FetchOptyFromSFModal from '@/components/crm/FetchOptyFromSFModal';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { LabelNames } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteQuoteMutation,
  useFilterQuoteMutation,
  useGetMetabenchApiQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery
} from '@/redux/actions';
import { usePostClearSupervisorSessionMutation } from '@/redux/actions/QuoteAgentAPI';
import { IQuote } from '@/types/cpq/quote';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { getLocalStorage, setLocalStorage } from '@/utils/localStorage';

const Quote: React.FC = () => {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const { entityPermission } = usePermissions(EntityNames.Pricing.quote);

  const [modalState, setModalState] = useState<{ mode: Mode; data?: IQuote }>();
  const [cloneData, setCloneData] = useState<IQuote>();
  const [filterData, setFilterData] = useState<any>();
  const [selectedRows, setSelectedRows] = useState<IQuote[]>([]);
  const [filterConfig, setFilterConfig] = useState({
    options: { createdBy: getLocalStorage('userQuote') === 'true' ? user?.email : undefined },
    page: 0,
    size: 20
  });
  const [isSFOptyModalVisible, setIsSFOptyModalVisible] = useState(false);
  const [isChatModalVisible, setIsChatModalVisible] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'agent'; message: string }[]>([]);
  const [sessionId, setSessionId] = useState<string>(`session_${Date.now()}`);
  const [uploadCatalogMode, setUploadCatalogMode] = useState<'Catalog DataSet' | 'NSC DataSet'>();

  const [filterQuote, { error: filterError, isLoading: filtering, isError }] = useFilterQuoteMutation();
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Pricing.quote,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const objectSettingsQuery = useGetMetabenchApiQuery(
    {
      pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=quote`
    },
    { skip: isEmpty(user?.roles) }
  );

  const [deleteQuote] = useDeleteQuoteMutation();
  const [postClearSupervisorSession] = usePostClearSupervisorSessionMutation();

  const handleFilter = async () => {
    if (!getLocalStorage('userQuote')) setLocalStorage('userQuote', 'true');

    const { options, page, size } = filterConfig;
    const filterRes: any = await filterQuote({ page, size, filter: options });
    const updatedRowData = map(filterRes?.data, (quote) => {
      return quote;
    });
    setFilterData({ ...filterRes.data, data: [...updatedRowData] });
  };

  useEffect(() => {
    handleFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterConfig]);

  const handleSearchText = (val: string) => {
    setFilterConfig((prev) => ({ ...prev, options: { ...prev.options, name: val === '' ? undefined : val }, page: 0 }));
  };

  const handleSearchFilter = (options: any) => {
    const { userQuote, startDate, endDate, ...rest } = options;

    let formattedStartDate: number;
    let formattedEndDate: number;
    if (startDate) {
      if (typeof startDate === 'object' && startDate.getTime) {
        formattedStartDate = startDate.getTime();
      } else {
        formattedStartDate = new Date(startDate).getTime();
      }
    }
    if (endDate) {
      if (typeof endDate === 'object' && endDate.getTime) {
        formattedEndDate = endDate.getTime();
      } else {
        formattedEndDate = new Date(endDate).getTime();
      }
    }

    setLocalStorage('userQuote', JSON.stringify(userQuote));

    setFilterConfig((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        ...rest,
        createdBy: userQuote ? user?.email : undefined,
        ...(formattedStartDate && { startDate: formattedStartDate }),
        ...(formattedEndDate && { endDate: formattedEndDate })
      },
      page: 0
    }));
  };

  const handleExecuteBulkAction = async (action: string) => {
    if (action === 'delete') {
      const promises = selectedRows.map((item) => deleteQuote({ id: item.id }));
      await Promise.all(promises);
      setSelectedRows([]);
    }
  };

  const handleOpenModal = (mode: Mode, id?: string) => {
    const editedQuote = find(filterData.data, (item) => item.id === id);
    if (editedQuote) {
      setModalState({ mode, data: id ? editedQuote : undefined });
    }
  };

  const handlePaginationChange = (page: number, size: number) => {
    setFilterConfig((prev) => ({ ...prev, page: page - 1, size }));
    setSelectedRows([]);
  };
  const handleCloseModal = () => setModalState(undefined);

  const handleClone = (id: string) => {
    const found = find(filterData?.data, (item) => item?.id === id);
    setCloneData(found);
  };

  const handleResetSession = async () => {
    console.log('handleResetSession triggered with:', { session_id: sessionId });
    try {
      await postClearSupervisorSession({ session_id: sessionId }).unwrap();
      setChatHistory([]);
      setSessionId(`session_${Date.now()}`);
      message.success('Chat session reset successfully.');
    } catch (error: any) {
      console.error('Session reset failed:', error);
      message.error(`Failed to reset session: ${error?.data?.detail || error?.message || 'Unknown error'}`);
    }
  };

  const getActions = useCallback(() => {
    const actions = [
      <Button
        key="bomUpload"
        size="middle"
        type="default"
        icon={<UploadOutlined />}
        onClick={() => setUploadCatalogMode('Catalog DataSet')}
      >
        BoM Upload
      </Button>,
      <Button
        key="addCrmEntityButton"
        size="middle"
        type="default"
        icon={<PlusOutlined />}
        onClick={() => setIsSFOptyModalVisible(true)}
      >
        Via Opportunity
      </Button>,
      <Button
        key="quoteAI"
        size="middle"
        type="default"
        icon={<MessageOutlined />}
        onClick={() => {
          console.log('Opening Quote .ai chat modal');
          setIsChatModalVisible(true);
        }}
      >
        Quote.ai
      </Button>
    ];
    if (entityPermission?.permissionTypes?.includes(PermissionType.CREATE)) {
      actions.push(
        <Button
          key="addCrmEntityButton"
          size="middle"
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalState({ mode: Mode.Create })}
        >
          {LabelNames.offer_quote}
        </Button>
      );
    }

    return actions;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityPermission?.permissionTypes]);

  return (
    <>
      <QuoteLayout
        headingProps={{
          title: LabelNames.offer_quote,
          buttons: getActions()
        }}
        error={filterError}
        modalState={modalState}
        onCloseModal={handleCloseModal}
        onRefetchData={handleFilter}
      >
        {((!filterData && !isError) || filtering) && <Loading />}
        {uploadCatalogMode && (
          <Modal width="90%" open title={'Upload'} onCancel={() => setUploadCatalogMode(undefined)} footer={null}>
            <ImportTable
              // accountId={accountId}
              layoutType={uploadCatalogMode}
              onBack={handleCloseModal}
              referenceId="BOM"
              source="quote"
            />
          </Modal>
        )}
        {isSFOptyModalVisible && (
          <FetchOptyFromSFModal onCancel={() => setIsSFOptyModalVisible(false)} open={isSFOptyModalVisible} />
        )}
        {!!cloneData && <CloneQuoteModal open={true} quote={cloneData} onCancel={() => setCloneData(undefined)} />}
        {!!filterError && <ErrorResult error={filterError} errorMessage="Error while fetching Offers data!" />}
        {!filterError && (
          <div className="h-full">
            <Table
              table={{
                rowData: filterData?.data,
                columnDefs: mapTableColumns({
                  fields: getQuoteMetadata({ entityDef: entityDefQuery?.data }),
                  selectionMap: selectOptionsQuery?.data,
                  objectSettings: find(
                    objectSettingsQuery.data,
                    (obj) => obj.roleId === user?.roles[0] && obj.entityAPIName === 'quote'
                  )?.listFields,
                  onView: (id: string) => router.push(`quote/${id}`),
                  onClone: handleClone,
                  ...(entityPermission?.permissionTypes?.includes(PermissionType.UPDATE) && {
                    onEdit: (id: string) => handleOpenModal(Mode.Edit, id)
                  }),
                  ...(entityPermission?.permissionTypes?.includes(PermissionType.DELETE) && {
                    onDelete: (id: string) => handleOpenModal(Mode.Delete, id)
                  })
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onSelectionChanged: (e) => setSelectedRows(e.api.getSelectedRows())
              }}
              tableActionsProps={{
                numBulkItems: selectedRows.length,
                objectName: EntityNames.Pricing.quote,
                onExecuteBulkActions: handleExecuteBulkAction,
                onFilter: handleSearchFilter,
                onReload: handleFilter,
                onSearchValueChange: handleSearchText,
                defaultFilterValue: { userQuote: getLocalStorage('userQuote') === 'true' ? true : false }
              }}
              pagination={{
                total: filterData?.totalElements,
                size: 'small',
                current: filterData?.currentPage,
                defaultPageSize: filterConfig.size,
                onChange: handlePaginationChange
              }}
            />
          </div>
        )}
      </QuoteLayout>

      <QuoteAIModal
        isVisible={isChatModalVisible}
        onCancel={() => setIsChatModalVisible(false)}
        chatHistory={chatHistory}
        chatMessage={chatMessage}
        setChatMessage={setChatMessage}
        handleResetSession={handleResetSession}
        setChatHistory={setChatHistory}
        sessionId={sessionId}
        handleFilter={handleFilter}
      />
    </>
  );
};

export default Quote;
