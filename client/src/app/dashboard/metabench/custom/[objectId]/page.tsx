'use client';

import React, { useEffect, useState } from 'react';

import { PlusCircleOutlined } from '@ant-design/icons';
import { Button, Flex, theme } from 'antd';
import { find, isEmpty } from 'lodash';
import { Params } from 'next/dist/shared/lib/router/utils/route-matcher';
import { useRouter } from 'next/navigation';

import DetailRenderer from '@/components/common/DetailRenderer';
import { getFieldMetadata, getObjectMetadata } from '@/components/common/metadata/metabench';
import ScrollSpy from '@/components/common/ScrollSpy';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Empty from '@/components/custom/Empty';
import Table from '@/components/custom/Table';
import CustomLayout from '@/components/metabench/custom/CustomLayout';
import { ApiPathNames } from '@/constants/entity';
import { MetabenchRenderType } from '@/constants/renderType';
import { useGetAllMetabenchObjectsQuery } from '@/redux/actions';
import { Mode } from '@/types/modal';

type Props = { params: Params };

const CustomDetail: React.FC<Props> = ({ params }) => {
  const router = useRouter();
  const { objectId } = params;
  const { token: themeToken } = theme.useToken();

  const [allObjFields, setAllObjFields] = useState<any>([]);
  const [allChildFields, setAllChildFields] = useState<any>([]);
  const [mode, setMode] = useState<Mode>();
  const [formType, setFormType] = useState<MetabenchRenderType>(MetabenchRenderType.Custom);
  const [parentData, setParentData] = useState<any>();
  const [childData, setChildData] = useState<any>(null);

  const allCustomObjectsQuery = useGetAllMetabenchObjectsQuery({ pathName: ApiPathNames.Metabench.custom_object_all });

  useEffect(() => {
    if (allCustomObjectsQuery?.isSuccess) {
      const found = find(allCustomObjectsQuery?.data, (e) => e?.id === objectId);
      setParentData(found);
    }
    setAllObjFields(getObjectMetadata({}));
    setAllChildFields(getFieldMetadata({}));
  }, [allCustomObjectsQuery, objectId]);

  const handleEditGroup = () => {
    setMode(Mode.Edit);
    setFormType(MetabenchRenderType.Custom);
  };

  const handleAddField = () => {
    setMode(Mode.Create);
    setChildData(null);
  };

  const handleEditField = (data: any, tab: MetabenchRenderType, mode: Mode) => {
    if (data) {
      setMode(mode);
      setFormType(tab);
      setChildData(data);
    }
  };

  const handleDeleteField = (data: any, tab: MetabenchRenderType, mode: Mode) => {
    if (data) {
      setMode(mode);
      setFormType(tab);
    }
  };

  const handleRefetch = () => {
    allCustomObjectsQuery?.refetch();
  };

  return (
    <>
      <CustomLayout
        mode={mode}
        onBack={() => router.push('/dashboard/metabench/custom')}
        breadcrumb={[{ title: 'Custom', href: '/dashboard/metabench/custom' }, { title: parentData?.name }]}
        childData={childData}
        parentData={parentData}
        openedFormType={formType}
        detailName={parentData?.name}
        onCloseModal={() => setMode(undefined)}
        onClickEdit={handleEditGroup}
        onRefetchData={handleRefetch}
      >
        <Flex vertical gap={themeToken.padding} className="h-full">
          <ScrollSpy
            initialSection={MetabenchRenderType.Custom}
            sections={[MetabenchRenderType.Custom, 'Fields']}
            titles={['Details', 'Fields']}
          >
            <DetailRenderer items={allObjFields} numCols={3} objectDetail={parentData} selectionMap={null} />
            <>
              <Flex align="center" justify="flex-end" className="mb-2">
                <Button icon={<PlusCircleOutlined />} onClick={handleAddField}>
                  Add
                </Button>
              </Flex>
              {!isEmpty(parentData?.fieldDefinitions) ? (
                <Table
                  table={{
                    columnDefs: mapTableColumns({
                      fields: allChildFields,
                      selectionMap: null,
                      // onView: (id: string) => onView && onView(id, relatedEntityType as MetabenchRenderType),
                      onEdit: handleEditField,
                      onDelete: handleDeleteField
                    }),
                    rowData: parentData?.fieldDefinitions
                  }}
                />
              ) : (
                <Empty type="colorful" />
              )}
            </>
          </ScrollSpy>
        </Flex>
      </CustomLayout>
    </>
  );
};

export default CustomDetail;
