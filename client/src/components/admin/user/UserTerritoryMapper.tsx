'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Button, Col, Flex, Modal, Row } from 'antd';
import { each, filter, find, includes, uniq } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { FieldDataTypes } from '@/constants/app';
import { useGetAllTerritoriesQuery } from '@/redux/actions';

type Props = {
  onCancel: () => any;
  onSubmit: (values: any) => any; // eslint-disable-line
  open: boolean;
  selectedData?: any;
  userDetails: any;
}; // eslint-disable-line

const UserTerritoryMapper: React.FC<Props> = ({ onCancel, onSubmit, open, selectedData, userDetails }) => {
  const [form] = AntForm.useForm();
  const [l6Data, setL6Data] = useState<any>({ show: false, options: [] });
  const [l7Data, setL7Data] = useState<any>({ show: false, options: [] });

  const allTerroritiesQuery = useGetAllTerritoriesQuery({});

  useEffect(() => {
    if (selectedData) {
      const formValues: any = { l5: [], l6: [], l7: selectedData };
      each(selectedData, (territoryId) => {
        const findTerritory = find(allTerroritiesQuery?.data, (data) => data.id === territoryId);
        const findL6 = find(
          allTerroritiesQuery?.data,
          (data) => data.hierarchyLevel === 6 && data.id === findTerritory?.parentTerritoryId
        );
        formValues.l5.push(
          find(allTerroritiesQuery?.data, (data) => data.hierarchyLevel === 5 && data.id === findL6?.parentTerritoryId)
            ?.id
        );
        formValues.l6.push(findL6?.id);
      });
      formValues.l5 = uniq(formValues.l5);
      formValues.l6 = uniq(formValues.l6);
      onL5Change(formValues.l5);
      onL6Change(formValues.l6);
      form.setFieldsValue(formValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTerroritiesQuery, form, selectedData]);

  const onL5Change = (value: any) => {
    setL6Data({
      show: true,
      options: filter(allTerroritiesQuery?.data, (item) => includes(value, item.parentTerritoryId))
    });
  };

  const onL6Change = (value: any) => {
    setL7Data({
      show: true,
      options: filter(allTerroritiesQuery?.data, (item) => includes(value, item.parentTerritoryId))
    });
  };

  const handleFinish = () => {
    const currentformValues = { ...form.getFieldsValue() };
    const payload = { ...userDetails, territories: currentformValues?.l7 };
    onSubmit(payload);
  };

  return (
    <>
      <Modal maskClosable={false} width={600} open={open} title="Territory Selection" onCancel={onCancel} footer={null}>
        <AntForm layout="vertical" form={form} onFinish={handleFinish}>
          <div className="h-[440px] mb-3">
            <Row gutter={24} style={{ marginBottom: 12 }} align="bottom">
              <Col span={8}>
                <GenericFormItem
                  field={{
                    cellClass: 'cell',
                    name: 'l5',
                    type: FieldDataTypes.picklist,
                    hide: false,
                    isEditable: true,
                    rules: [{ required: true }],
                    isViewable: true,
                    label: 'L5',
                    pinned: 'left',
                    span: 12,
                    options: filter(allTerroritiesQuery?.data, (item) => item.hierarchyLevel === 5),
                    onChange: onL5Change
                  }}
                  select={{
                    loading: allTerroritiesQuery.isLoading,
                    mode: 'multiple'
                  }}
                />
              </Col>
              {l6Data.show && (
                <>
                  <Col span={8}>
                    <GenericFormItem
                      field={{
                        cellClass: 'cell',
                        name: 'l6',
                        type: FieldDataTypes.picklist,
                        hide: false,
                        isEditable: true,
                        rules: [{ required: true }],
                        isViewable: true,
                        label: 'L6',
                        options: l6Data.options,
                        onChange: onL6Change,
                        span: 12
                      }}
                      select={{
                        //loading: selectionsByObjectName.isLoading,
                        mode: 'multiple'
                      }}
                    />
                  </Col>
                  {l7Data.show && (
                    <Col span={8}>
                      <GenericFormItem
                        field={{
                          cellClass: 'cell',
                          name: 'l7',
                          type: FieldDataTypes.picklist,
                          hide: false,
                          isEditable: true,
                          rules: [{ required: true }],
                          isViewable: true,
                          label: 'L7',
                          options: l7Data.options,
                          span: 12
                        }}
                        select={{
                          mode: 'multiple'
                        }}
                      />
                    </Col>
                  )}
                </>
              )}
            </Row>
          </div>
          <Flex gap="small" justify="flex-end">
            <Button onClick={onCancel}>Cancel</Button>
            <Button type="primary" onClick={() => form.submit()}>
              Save
            </Button>
          </Flex>
        </AntForm>
      </Modal>
    </>
  );
};

export default UserTerritoryMapper;
