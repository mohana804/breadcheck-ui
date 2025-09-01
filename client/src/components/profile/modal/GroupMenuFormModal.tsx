import React, { useEffect, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Form } from 'antd';
import { some } from 'lodash';

import { FieldDataTypes } from '@/constants/app';

import StatusFormModal from './StatusFormModal';
import { SideGrid } from '../../common/agGird/CommonDragDropGrids';
import ModalForm from '../../common/modal/ModalForm';
import { getColumn } from '../../common/table/tableHelper';
import { Title } from '../../custom/Typography';

type Props = {
  open: boolean;
  rowData: any[];
  editedGroup?: any;
  entity?: any;
  onCancel: () => any;
  onSubmit: (vals: any, selectedItems: any[]) => any; // eslint-disable-line
};

const GroupMenuFormModal: React.FC<Props> = ({ open, rowData, editedGroup, entity, onCancel, onSubmit }) => {
  const [groupForm] = Form.useForm<any>();
  const [gridApi, setGridApi] = useState<GridApi>();
  const [allItems, setAllItems] = useState<any[]>([]);
  const [openStatusForm, setOpenStatusForm] = useState(false);
  const [editedStatus, setEditedStatus] = useState<any>(); // eslint-disable-line

  useEffect(() => {
    if (editedGroup && gridApi) {
      groupForm.setFieldsValue({ ...editedGroup });
      gridApi.forEachNode((node) => {
        if (
          some(editedGroup.items, (item) =>
            entity === 'contract' ? item.displayName === node.data.displayName : item.href === node.data.href
          )
        ) {
          node.setSelected(true);
        }
      });
    }
  }, [editedGroup, groupForm, gridApi, rowData, allItems, entity]);

  useEffect(() => {
    setAllItems([...rowData, ...(editedGroup ? editedGroup.items : [])]);
  }, [rowData, editedGroup]);

  const handleAddNewStatus = (newStatus: any) => {
    setAllItems((prev) => [newStatus, ...prev]);
  };

  const handleSubmit = (vals: any) => {
    onSubmit({ ...editedGroup, ...vals }, gridApi?.getSelectedRows() || []);
    handleClose();
  };

  const handleClose = () => {
    onCancel();
    groupForm.resetFields();
    gridApi?.deselectAll();
  };

  return (
    <>
      {entity === 'contract' && (
        <StatusFormModal
          open={openStatusForm}
          editedGroup={editedGroup}
          onCancel={() => {
            setOpenStatusForm(false);
            setEditedStatus(undefined);
          }}
          onSubmit={handleAddNewStatus}
        />
      )}
      <ModalForm
        width={640}
        open={open}
        form={groupForm}
        title="Group Menu"
        fields={[
          {
            name: 'name',
            type: FieldDataTypes.input,
            isEditable: true,
            isViewable: true,
            rules: [{ required: true }],
            span: 12
          },
          {
            name: 'isActive',
            type: FieldDataTypes.checkbox,
            isEditable: false,
            isViewable: true,
            span: 12
          }
          // {
          //   name: 'description',
          //   type: FieldDataTypes.textArea,
          //   isEditable: true,
          //   isViewable: true,
          //   span: 24
          // }
        ]}
        onCancel={handleClose}
        onSubmit={handleSubmit}
      >
        {/* <Form.Item name={'symbol'} label="Symbol">
        <Select
          size="large"
          placeholder="Please Select"
          options={[
            { label: 'Star', value: 'star', icon: <StarOutlined /> },
            { label: 'Ball', value: 'Ball', icon: <StarOutlined /> }
          ]}
          optionRender={(option) => (
            <Flex gap={8}>
              {option.data.icon}
              {option.data.label}
            </Flex>
          )}
        />
      </Form.Item> */}

        <Title className="mb-2 mt-3">Add sub-Menu</Title>
        <div style={{ height: 'cal(100vh - 362px)' }} className="rounded-md border-neutral-300 border-solid border p-3">
          <SideGrid
            // {...(entity === 'contract'
            //   ? {
            //       customBtn: {
            //         side: 'left',
            //         icon: <PlusOutlined />,
            //         onClick: () => setOpenStatusForm(true),
            //         label: 'Status'
            //       }
            //     }
            //   : {})}
            hint={`Select the preference(s) from the list below`}
            gridApi={gridApi}
            setGridApi={setGridApi}
            rowData={allItems}
            colDefs={[getColumn(entity === 'contract' ? 'displayName' : 'labelName', 'Available Menus')]}
            selectedRows={[]}
            extraOptions={{ defaultColDef: { flex: 1 } }}
            uniqueFieldName="id"
            enableRowDragCheck={false}
            setSelectedRows={() => {}}
          />
        </div>
      </ModalForm>
    </>
  );
};

export default GroupMenuFormModal;
