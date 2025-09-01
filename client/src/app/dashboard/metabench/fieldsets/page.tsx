'use client';
import React, { useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { useRouter } from 'next/navigation';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Button from '@/components/custom/Button';
import Table from '@/components/custom/Table';
import FieldsetModalForm from '@/components/metabench/fieldset/FieldsetModalForm';
import MetabenchLayout from '@/components/metabench/MetabenchLayout';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';

const Fieldsets: React.FC = () => {
  const router = useRouter();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editData, setEditData] = useState<any>(null); // State to hold data for editing
  const allFieldsetsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.fieldsets });

  const onView = (id: string) => {
    const record = allFieldsetsQuery?.data?.find((item: any) => item.id === id);
    if (record) {
      const { entityName, type } = record;
      router.push(`fieldsets/${id}?entityName=${entityName}&type=${type}`);
    }
  };

  const onEdit = (id: string) => {
    const record = allFieldsetsQuery?.data?.find((item: any) => item.id === id);
    if (record) {
      setEditData(record); // Set the record data for editing
      setIsModalVisible(true); // Open modal
    }
  };

  const handleAddClick = () => {
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
  };

  return (
    <>
      <MetabenchLayout
        error={allFieldsetsQuery.error}
        onReload={allFieldsetsQuery.refetch}
        onCloseModal={() => {}}
        pathName=""
        getAllPathName=""
        headingProps={{
          title: 'FieldSets',
          buttons: [
            <Button
              key="addCrmEntityButton"
              size="large"
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddClick}
            >
              Add
            </Button>
          ]
        }}
      >
        <Flex vertical className="h-full">
          <Table
            loading={allFieldsetsQuery.isFetching}
            table={{
              rowData: allFieldsetsQuery?.data,
              columnDefs: mapTableColumns({
                fields: [
                  {
                    name: 'entityName',
                    type: FieldDataTypes.text,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    minWidth: 210
                  },
                  // {
                  //   name: 'name',
                  //   type: FieldDataTypes.text,
                  //   hide: false,
                  //   isEditable: true,
                  //   rules: [{ required: true }],
                  //   isViewable: true,
                  //   minWidth: 210
                  // },
                  {
                    name: 'type',
                    type: FieldDataTypes.text,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    minWidth: 210
                  }
                ],
                onView: (id: string) => onView(id),
                onEdit: (id: string) => onEdit(id)
              })
            }}
          />
        </Flex>
      </MetabenchLayout>

      {isModalVisible && (
        <FieldsetModalForm
          fieldSetData={editData}
          preSelectedRows={
            editData?.fields ? Object.keys(editData.fields).map((key) => ({ name: key, ...editData.fields[key] })) : []
          } // Map fields to rows
          onClose={handleModalClose}
        />
      )}
    </>
  );
};

export default Fieldsets;
