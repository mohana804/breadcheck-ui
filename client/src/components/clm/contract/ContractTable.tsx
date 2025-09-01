import { BookOutlined, CloseOutlined, CopyOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons';
import { Button, Pagination, Tabs } from 'antd';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { AiOutlineTable } from 'react-icons/ai';
import { LuLayoutGrid } from 'react-icons/lu';
import { styled } from 'styled-components';

import { getContractMetadata } from '@/components/common/metadata/clm';
import TableActions from '@/components/common/page/TableActions';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { EntityNames } from '@/constants/entity';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';

import ContractCards from './ContractCards';

const TableContainer = styled.div`
  height: 100%;
  position: relative;
`;
const TableActionsWrapper = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  z-index: 10;
`;
const TabsContent = styled.div`
  height: calc(100% - 52px - 22px);
  padding-bottom: 12px;
`;
const FilterRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;
const FilterLeft = styled.div`
  display: flex;
  gap: 8px;
  margin-left: 8px;
`;
const FilterRight = styled.div`
  flex-grow: 1;
  display: flex;
  justify-content: flex-end;
`;

interface ContractData {
  rowData: any[];
  minimalRowData: any[];
  entityDef: any;
  contractType?: string;
  selectionMap: any;
}

interface ContractHandlers {
  onExecuteBulkAction: (action: string) => void; // eslint-disable-line
  onSearch: (value: string) => void; // eslint-disable-line
  onApplyFilters: (filterValues: any) => void; // eslint-disable-line
  onReload: () => void;
  onSelectionChange: (rows: any[]) => void; // eslint-disable-line
  onOpenModal: (mode: Mode, id?: string) => void; // eslint-disable-line
  onCancel: (id: string) => void; // eslint-disable-line
  onAmendmentClick: (id: string) => void; // eslint-disable-line
  onClearFilters: () => void;
  setModalState: (val: any) => void; // eslint-disable-line
  router: AppRouterInstance;
}

interface ContractUIState {
  activeKey: string;
  setActiveKey: (key: string) => void; // eslint-disable-line
  activeFilterCount: number;
}

interface ContractPagination {
  currentPage: number;
  totalElements: number;
  onPageChange: (page: number, size: number) => void; // eslint-disable-line
}

interface ContractTableViewProps {
  isLoading: boolean;
  isWorkshop: boolean;
  selectedRows: any[];
  filterOptions: Record<string, any>;
  permission: PermissionType[] | undefined;
  data: ContractData;
  handlers: ContractHandlers;
  uiState: ContractUIState;
  pagination: ContractPagination;
}

const ContractTableView = ({
  isLoading,
  filterOptions,
  selectedRows,
  data,
  handlers,
  uiState,
  pagination,
  permission,
  isWorkshop
}: ContractTableViewProps) => {
  const { rowData, minimalRowData, entityDef, contractType, selectionMap } = data;
  const {
    onExecuteBulkAction,
    onSearch,
    onApplyFilters,
    onReload,
    onSelectionChange,
    onOpenModal,
    onCancel,
    onAmendmentClick,
    onClearFilters,
    setModalState,
    router
  } = handlers;
  const { activeKey, setActiveKey, activeFilterCount } = uiState;
  const { currentPage, totalElements, onPageChange } = pagination;

  return (
    <TableContainer>
      <TableActionsWrapper>
        <TableActions
          numBulkItems={selectedRows.length}
          objectName={EntityNames.Clm.contract}
          onExecuteBulkActions={onExecuteBulkAction}
          onSearch={onApplyFilters}
          onReload={onReload}
          loading={isLoading}
          onSearchValueChange={onSearch}
          defaultFilterValue={{
            ...filterOptions
            // userContracts: getLocalStorage('userContracts') === 'true'
          }}
        />
      </TableActionsWrapper>

      <Tabs
        activeKey={activeKey}
        onChange={setActiveKey}
        items={['Table', 'Cards'].map((tab) => ({
          key: tab,
          icon: tab === 'Table' ? <AiOutlineTable /> : <LuLayoutGrid />,
          label: <span className="text-sm leading-[22px]">{tab}</span>
        }))}
      />

      <TabsContent>
        {activeKey === 'Table' ? (
          <Table
            loading={isLoading}
            table={{
              rowData,
              columnDefs: mapTableColumns({
                fields: getContractMetadata({ entityDef, contractType }),
                selectionMap,
                hideActions: () => [],
                customActions: (data: any) => {
                  const actions = [
                    {
                      tooltipProps: { title: 'View' },
                      buttonProps: {
                        icon: <EyeOutlined />,
                        onClick: () =>
                          router.replace(isWorkshop ? `clm/contract/${data.id}?source=workshop` : `contract/${data.id}`)
                      }
                    }
                  ];
                  if (data?.status?.toLowerCase() === 'cancelled') return actions;
                  if (
                    permission?.includes(PermissionType.UPDATE) &&
                    !['active', 'signed'].includes(data?.status?.toLowerCase())
                  ) {
                    actions.push({
                      tooltipProps: { title: 'Edit' },
                      buttonProps: { icon: <EditOutlined />, onClick: () => onOpenModal(Mode.Edit, data.id) }
                    });
                  }
                  if (
                    permission?.includes(PermissionType.DELETE) &&
                    !['active', 'signed'].includes(data?.status?.toLowerCase())
                  ) {
                    actions.push({
                      tooltipProps: { title: 'Cancel' },
                      buttonProps: { icon: <CloseOutlined />, onClick: () => onCancel(data.id) }
                    });
                  }
                  if (!['active', 'signed'].includes(data?.status?.toLowerCase())) {
                    actions.push({
                      tooltipProps: { title: 'Clone' },
                      buttonProps: { icon: <CopyOutlined />, onClick: () => onOpenModal(Mode.Clone, data.id) }
                    });
                  }
                  if (
                    data?.type?.toLowerCase() !== 'nda' &&
                    ['active', 'signed'].includes(data?.status?.toLowerCase())
                  ) {
                    actions.push({
                      tooltipProps: { title: 'Amendment' },
                      buttonProps: { icon: <BookOutlined />, onClick: () => onAmendmentClick(data.id) }
                    });
                  }
                  return actions;
                }
              }),
              rowSelection: 'multiple',
              rowMultiSelectWithClick: true,
              suppressRowClickSelection: true,
              onSelectionChanged: (e) => onSelectionChange(e.api.getSelectedRows())
            }}
          />
        ) : (
          <ContractCards rowData={minimalRowData} fetching={isLoading} setModalState={setModalState} />
        )}
      </TabsContent>

      <FilterRow>
        <FilterLeft>
          {activeFilterCount > 0 && (
            <Button size="small" onClick={onClearFilters} type="primary">
              Clear Filters ({activeFilterCount})
            </Button>
          )}
        </FilterLeft>
        <FilterRight>
          <Pagination
            size="small"
            total={totalElements || 0}
            current={currentPage}
            onChange={onPageChange}
            defaultPageSize={20}
            showSizeChanger
            showTotal={(total) => `Total ${total} items`}
          />
        </FilterRight>
      </FilterRow>
    </TableContainer>
  );
};

export default ContractTableView;
