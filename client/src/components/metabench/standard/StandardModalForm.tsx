'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm, Checkbox, Tabs, Flex } from 'antd';
import { each, filter, isEmpty, join, pick, split, cloneDeep } from 'lodash';
import { useRouter } from 'next/navigation';

import DynamicForm from '@/components/common/form/DynamicForm';
import Form from '@/components/common/form/Form';
import { getFieldMetadata, getObjectMetadata } from '@/components/common/metadata/metabench';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import Input from '@/components/custom/Input';
import { Title } from '@/components/custom/Typography';
import { FieldTypes } from '@/constants/app';
import { SelectionNames } from '@/constants/selection';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetSelectOptionsQuery, useUpsertEntityDefinitionMutation } from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';

const { TabPane } = Tabs;

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onReload: () => any;
};

const StandardModalForm: React.FC<Props> = ({ editedData, mode, open, onClose, onReload }) => {
  const router = useRouter();
  const [fieldsForm] = AntForm.useForm<any>();
  const [headerForm] = AntForm.useForm();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [standardFieldItems, setStandardFieldItems] = useState<IMetadata[]>([]);
  const [objectFormItems, setObjectFormItems] = useState<IMetadata[]>([]);
  const [allFieldsChecked, setAllFieldsChecked] = useState(false);

  const [customFieldsFull, setCustomFieldsFull] = useState<any[]>([]);
  const [standardFieldsFull, setStandardFieldsFull] = useState<any[]>([]);

  const [currentTab, setCurrentTab] = useState('custom');
  const [customSearchTerm, setCustomSearchTerm] = useState('');
  const [standardSearchTerm, setStandardSearchTerm] = useState('');

  const selectOptionsQuery = useGetSelectOptionsQuery({});
  const [updateEntityDef] = useUpsertEntityDefinitionMutation();

  const customFieldsRaw = AntForm.useWatch('customFields', fieldsForm);

  const customFields = React.useMemo(() => customFieldsRaw || [], [customFieldsRaw]);

  useEffect(() => {
    if (customFields.length > 0) {
      setAllFieldsChecked(customFields.every((f: any) => f?.auditLoggingEnabled));
    } else {
      setAllFieldsChecked(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, customFields]);

  useEffect(() => {
    if (selectOptionsQuery?.isSuccess) {
      const typeOptions = selectOptionsQuery.data?.[SelectionNames.Metabench.custom_object] || [];

      const allFieldDefs = getFieldMetadata({ typeOptions });
      const editableFields = filter(allFieldDefs, (e: IMetadata) => e?.isEditable);
      setFormItems(editableFields);

      const stdItems = allFieldDefs.map((field) => ({
        ...field,
        isDisabled: !['label', 'auditLoggingEnabled'].includes(field.name as any)
      }));
      setStandardFieldItems(stdItems);

      const objItems = filter(getObjectMetadata({ selectionMap: selectOptionsQuery.data }), (e: IMetadata) =>
        ['isPermissionAllowed', 'activityLoggingEnabled', 'auditLoggingEnabled', 'businessModule'].includes(
          e.name as any
        )
      );
      setObjectFormItems(objItems);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectOptionsQuery]);

  useEffect(() => {
    if (editedData) {
      const allFields = editedData?.fieldDefinitions || [];

      const customFieldDefs = allFields.filter((f: any) => f.fieldType !== 'Standard');
      const standardFieldDefs = allFields.filter((f: any) => f.fieldType === 'Standard');

      setCustomFieldsFull(cloneDeep(customFieldDefs));
      setStandardFieldsFull(cloneDeep(standardFieldDefs));

      fieldsForm.setFieldsValue({
        customFields: customFieldDefs,
        standardFields: standardFieldDefs
      });

      headerForm.setFieldsValue({
        activityLoggingEnabled: editedData.activityLoggingEnabled,
        auditLoggingEnabled: editedData.auditLoggingEnabled,
        businessModule: isEmpty(editedData.businessModule) ? null : split(editedData.businessModule, ','),
        isPermissionAllowed: editedData.isPermissionAllowed
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  const filterAndSetCustomFields = (term: string) => {
    setCustomSearchTerm(term);
    if (!term) {
      fieldsForm.setFieldsValue({ customFields: customFieldsFull });
    } else {
      const filtered = customFieldsFull.filter((field) => field.label?.toLowerCase().includes(term.toLowerCase()));
      fieldsForm.setFieldsValue({ customFields: filtered });
    }
  };

  const filterAndSetStandardFields = (term: string) => {
    setStandardSearchTerm(term);
    if (!term) {
      fieldsForm.setFieldsValue({ standardFields: standardFieldsFull });
    } else {
      const filtered = standardFieldsFull.filter((field) => field.label?.toLowerCase().includes(term.toLowerCase()));
      fieldsForm.setFieldsValue({ standardFields: filtered });
    }
  };

  const handleCheckAllAuditLogging = (checked: boolean) => {
    const updated = (fieldsForm.getFieldValue('customFields') || []).map((field: any) => ({
      ...field,
      auditLoggingEnabled: checked
    }));
    fieldsForm.setFieldValue('customFields', updated);
    setAllFieldsChecked(checked);

    const updatedFull = customFieldsFull.map((field) => ({
      ...field,
      auditLoggingEnabled: checked
    }));
    setCustomFieldsFull(updatedFull);
  };

  const handleSubmit = async () => {
    const { customFields: filteredCustom = [], standardFields: filteredStandard = [] } = fieldsForm.getFieldsValue();
    const objectValues = headerForm.getFieldsValue();

    const mergeFields = (fullList: any[], filteredList: any[]) => {
      const merged = fullList.map((orig) => {
        const updated = filteredList.find((f) => f.name === orig.name);
        return updated ? { ...orig, ...updated } : orig;
      });
      return merged;
    };

    const mergedCustomFields =
      customFieldsFull.length > 0 ? mergeFields(customFieldsFull, filteredCustom) : filteredCustom;
    const mergedStandardFields =
      standardFieldsFull.length > 0 ? mergeFields(standardFieldsFull, filteredStandard) : filteredStandard;

    const pickFields = [
      'name',
      'label',
      'fieldDataType',
      'editable',
      'visible',
      'required',
      'auditLoggingEnabled',
      'fieldLength'
    ];

    const payloadFields: any[] = [];

    each([...mergedCustomFields, ...mergedStandardFields], (field: any, index: number) => {
      if (field?.['fieldDataType'] === 'LOOKUP') {
        const lookup = { ...field, fieldType: FieldTypes.custom, referencedObject: mergedCustomFields[index] };
        payloadFields.push({ ...pick(lookup, pickFields), fieldType: field.fieldType || FieldTypes.custom });
      } else if (field?.['fieldDataType'] === 'PICKLIST') {
        const picklist = { ...field, fieldType: FieldTypes.custom, validations: field?.validations };
        payloadFields.push({ ...pick(picklist, pickFields), fieldType: field.fieldType || FieldTypes.custom });
      } else {
        payloadFields.push({ ...pick(field, pickFields), fieldType: field.fieldType || FieldTypes.custom });
      }
    });

    const payload = {
      ...editedData,
      ...objectValues,
      businessModule: join(objectValues.businessModule || [], ','),
      fieldDefinitions: payloadFields
    };

    const response = await updateEntityDef(payload);
    dispatchResponseMessage({ response, entity: 'Standard Object', name: payload?.name });

    if (mode === Mode.Create) {
      router.push('/dashboard/metabench/standard');
    }

    fieldsForm.resetFields();
    onReload();
    handleClose();
  };

  const handleClose = () => {
    setCurrentTab('custom');
    setCustomSearchTerm('');
    setStandardSearchTerm('');
    onClose();
  };

  return (
    <ModalForm
      title={
        <>
          Custom Fields
          <TitleDivider type="vertical" />
          {`Edit ${editedData?.name}`}
        </>
      }
      fields={[]}
      form={fieldsForm}
      mode={mode}
      open={open}
      onCancel={handleClose}
      onSubmit={handleSubmit}
      width={1200}
    >
      <div style={{ marginBottom: 16 }}>
        <Title level={5} className="mb-2">
          Object Definitions (4)
        </Title>
        <Form formTitle="" form={headerForm} fields={objectFormItems} hideBtns layout="vertical" />
      </div>

      <Tabs activeKey={currentTab} defaultActiveKey="custom" className="mt-4" onChange={(key) => setCurrentTab(key)}>
        <TabPane tab={`Custom Fields (${customFieldsFull.length})`} key="custom">
          <Flex justify="space-between">
            <Input
              placeholder="Search Custom Fields"
              value={customSearchTerm}
              onChange={(e) => filterAndSetCustomFields(e.target.value)}
              style={{ marginBottom: 8, width: 250 }}
            />
            <div className="mb-2 flex justify-between items-center">
              <Checkbox checked={allFieldsChecked} onChange={(e) => handleCheckAllAuditLogging(e.target.checked)}>
                Check All Audit Logging
              </Checkbox>
            </div>
          </Flex>
          <DynamicForm
            disableAdd={false}
            form={fieldsForm}
            title="Custom Fields"
            listName="customFields"
            fields={formItems}
            onFinish={handleSubmit}
          />
        </TabPane>

        <TabPane tab={`Standard Fields (${standardFieldsFull.length})`} key="standard">
          <Input
            placeholder="Search Standard Fields"
            value={standardSearchTerm}
            onChange={(e) => filterAndSetStandardFields(e.target.value)}
            style={{ marginBottom: 8, width: 250 }}
          />
          <DynamicForm
            disableAdd={true}
            form={fieldsForm}
            title="Standard Fields"
            listName="standardFields"
            fields={standardFieldItems}
            onFinish={handleSubmit}
          />
        </TabPane>
      </Tabs>
    </ModalForm>
  );
};

export default StandardModalForm;
