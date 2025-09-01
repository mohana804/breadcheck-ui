import React from 'react';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, Form, FormInstance, theme, Tooltip } from 'antd';
import { isArray, startCase } from 'lodash';

import CollapseBox from '@/components/common/form/CollapseBox';
import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getContractStatusFields } from '@/components/common/metadata/clm';
import { Text } from '@/components/custom/Typography';
import { FieldDataTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { useGetSelectOptionsQuery } from '@/redux/actions';

type Props = {
  infoForm: FormInstance;
  stageName: string | number;
  removeStage?: (stageName: string) => void; // eslint-disable-line
};

const StagesRenderer: React.FC<Props> = ({ infoForm, stageName, removeStage }) => {
  const { token } = theme.useToken();
  const selectOptionsQuery = useGetSelectOptionsQuery({}); // eslint-disable-line

  return (
    <CollapseBox
      key={stageName}
      showOnLeft
      text={
        <Text level={2} style={{ color: token.colorPrimary }}>
          Stage
        </Text>
      }
      className="rounded-md p-3"
      colorBackground={'colorBgContainer'}
      icon={
        <Tooltip title={`Delete ${startCase(stageName.toString())}`}>
          <Button
            type="text"
            shape="circle"
            icon={<DeleteOutlined />}
            onClick={() => removeStage?.(stageName.toString())}
          />
        </Tooltip>
      }
    >
      <Flex gap={8} vertical>
        {/* Stage Name Input */}
        <GenericFormItem
          field={{
            cellClass: 'name-cell',
            name: [stageName, 'stageName'],
            label: 'Stage Name',
            type: FieldDataTypes.picklist,
            hide: false,
            isEditable: true,
            rules: [{ required: true }],
            isViewable: true,
            options: selectOptionsQuery.data?.[SelectionNames.Clm.Contract.stageName],
            optionsKeyField: 'displayName',
            optionsNameField: 'displayName',
            span: 12
          }}
          select={{ style: { background: token.colorWhite } }}
        />
        {/* Status List */}
        <CollapseBox showOnLeft text="Status" textLevel={3}>
          <Form.List name={[stageName, 'statuses']}>
            {(statusFields, { add: addStatus, remove: removeStatus }) => (
              <>
                {statusFields.map(({ key: statusKey, name: statusName }: any) => (
                  <Flex key={statusKey} gap={8} align="center">
                    <FormItemsRenderer
                      form={infoForm}
                      fields={getContractStatusFields(selectOptionsQuery.data).map((f) => ({
                        ...f,
                        name: [statusName].concat(isArray(f.name) ? f.name : [f.name])
                      }))}
                      rowGutter={0}
                      fullWidth
                    />
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      onClick={() => removeStatus(statusName)}
                      style={{ transform: 'translateY(35%)' }}
                    />
                  </Flex>
                ))}
                <Button className="mt-3" onClick={() => addStatus()} icon={<PlusOutlined />}>
                  Add Status
                </Button>
              </>
            )}
          </Form.List>
        </CollapseBox>
      </Flex>
    </CollapseBox>
  );
};

export default StagesRenderer;
