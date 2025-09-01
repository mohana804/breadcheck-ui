'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button, Tabs } from 'antd';
import axios from 'axios';
import { useRouter, useSearchParams } from 'next/navigation';
import { AiOutlineTable } from 'react-icons/ai';
import { LuLayoutGrid } from 'react-icons/lu';

import ErrorResult from '@/components/common/ErrorResult';
import { getTemplateMetadata } from '@/components/common/metadata/template';
import { TTemplateType } from '@/components/common/metadata/template/templateModel';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Pagination from '@/components/custom/Pagination';
import Table from '@/components/custom/Table';
import TemplateLayout from '@/components/template/TemplateLayout';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { RouteNames } from '@/constants/route';
import useFilterTemplate from '@/hooks/useFilterTemplate';
import { template_uri, useGetMetabenchObjByNameQuery, useGetSelectOptionsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';
import { ITemplate } from '@/types/template';
import { getLocalStorage } from '@/utils/localStorage';

const tabs: TTemplateType[] = ['Contract', 'Offer', 'Invoice', 'User Notification', 'Approval'];

const Templates = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source');
  const [modalState, setModalState] = useState<{ mode: Mode; data?: ITemplate }>();
  const [activeKey, setActiveKey] = useState<string>('Contract');
  const [rowData, setRowData] = useState<ITemplate[]>([]);
  const [selectedRows, setSelectedRows] = useState<ITemplate[]>([]);
  const isWorkshop = typeof window !== 'undefined' && window.location.pathname.includes(RouteNames.Workshop);

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Template.contract,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const {
    filter,
    filterConfig,
    data: filteredData,
    error: filterError,
    isLoading: filtering,
    refetch: refetchFilterTemplate
  } = useFilterTemplate({
    type: activeKey
  });

  // Update filters when tab changes
  useEffect(() => {
    filter({
      ...filterConfig,
      options: {
        ...filterConfig.options,
        entityType: activeKey,
        isActive: true
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey]);

  // Update row data when filtered data changes
  useEffect(() => {
    if (filteredData) {
      setRowData(filteredData);
    }
  }, [filteredData]);

  const handleSearchText = (val: string) => {
    filter({
      ...filterConfig,
      options: {
        ...filterConfig.options,
        name: val === '' ? undefined : val
      },
      page: 0
    });
  };

  const handleSearchFilter = (options: any) => {
    filter({
      ...filterConfig,
      options: {
        ...filterConfig.options,
        ...options
      },
      page: 0
    });
  };

  const handlePaginationChange = (page: number, size: number) => {
    filter({ ...filterConfig, page: page - 1, size });
    setSelectedRows([]);
  };

  const handleViewTemplate = (id: string) => {
    router.replace(isWorkshop ? `template/${id}?source=workshop` : `template/${id}`);
  };

  const handleDownload = async (contract: ITemplate) => {
    const { id, fileType, name, filePath } = contract;
    const token = getLocalStorage('accessToken');

    axios({
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      method: 'GET',
      responseType: 'blob',
      url: `${template_uri}/templates/downloadFile?id=${id}`
    }).then((response: any) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      let extension: string | undefined = '';
      if (fileType) {
        extension = fileType;
      } else if (filePath) {
        const parts = filePath.split('.');
        if (parts.length > 1) {
          extension = parts.pop();
        }
      }
      link.setAttribute('download', `${name}.${extension}`);
      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    });
  };

  const renderTable = () => {
    const tableProps = {
      loading: filtering,
      table: {
        rowData,
        columnDefs: mapTableColumns({
          fields: getTemplateMetadata({ entityDef: entityDefQuery?.data, handleDownload }),
          selectionMap: selectOptionsQuery?.data,
          onView: handleViewTemplate
        }),
        rowSelection: 'multiple' as 'multiple',
        rowMultiSelectWithClick: true,
        suppressRowClickSelection: true,
        overviewWidth: '390px',
        onSelectionChanged: (e: any) => setSelectedRows(e.api.getSelectedRows())
      }
    };

    return <Table {...tableProps} />;
  };

  return (
    <TemplateLayout
      headingProps={{
        title: 'Templates',
        ...(source === 'workspace' && {
          onBack: () => router.push('/dashboard/workshop?entity=contract&tab=workspace')
        }),
        buttons: [
          <Button
            key="addTemplateButton"
            size="large"
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalState({ mode: Mode.Create })}
          >
            Template
          </Button>
        ]
      }}
      onRefetchData={refetchFilterTemplate}
      modalState={modalState}
      onCloseModal={() => setModalState(undefined)}
    >
      {filterError ? (
        <ErrorResult error={JSON.stringify(filterError)} errorMessage="Error while fetching Templates data!" />
      ) : (
        <div style={{ height: 'calc(100%)' }} className="relative">
          <div className="absolute top-0 right-0 z-10">
            <TableActions
              numBulkItems={selectedRows.length}
              objectName={activeKey === 'Contract' ? EntityNames.Clm.contract : EntityNames.Pricing.quote}
              onFilter={handleSearchFilter}
              onSearchValueChange={handleSearchText}
            />
          </div>

          <Tabs
            activeKey={activeKey}
            onChange={setActiveKey}
            items={tabs.map((tab) => ({
              key: tab,
              icon: tab === 'Contract' ? <AiOutlineTable /> : <LuLayoutGrid />,
              label: <span className="text-sm leading-[22px]">{tab}</span>
            }))}
          />

          <div style={{ height: 'calc(100% - 52px - 22px)' }} className="pb-3">
            {renderTable()}
          </div>

          <div className="flex justify-end">
            <Pagination
              size="small"
              total={filteredData?.totalElements}
              current={filteredData?.currentPage}
              onChange={handlePaginationChange}
              defaultPageSize={10}
              showSizeChanger
              showTotal={(total) => `Total ${total} items`}
            />
          </div>
        </div>
      )}
    </TemplateLayout>
  );
};

export default Templates;
