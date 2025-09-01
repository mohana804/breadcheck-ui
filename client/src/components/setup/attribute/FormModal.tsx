import React, { useCallback, useEffect, useState } from 'react';

import { Form as AntForm, Col, Divider, Row } from 'antd';
import dayjs from 'dayjs';
import { difference, each, filter, find, isEmpty, map, omit } from 'lodash';

import DynamicForm from '@/components/common/form/DynamicForm';
import GenericFormItem from '@/components/common/form/GenericFormItem';
import { getAttrValueMetadata, getAttributeMetadata } from '@/components/common/metadata/setup';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { FieldDataTypes } from '@/constants/app';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllTagsQuery,
  useGetAttributeValuesByAttributeIdQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import attributeAPI from '@/redux/actions/setup/attributeAPI';
import setupAPI from '@/redux/actions/setupAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IAttributeType } from '@/types/setup/attribute';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmitSuccess: () => void;
};

const defaultAttributeValue = {
  description: '',
  isActive: true,
  isDefault: false,
  name: ''
};

const AttributeFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmitSuccess } = props;

  const dispatch = useAppDispatch();

  const [form] = AntForm.useForm<any>();
  const attributeTypeFormVal = AntForm.useWatch('attributeType', form) ?? FieldDataTypes.input;
  const formAttrValues = AntForm.useWatch('attributeValueFields', form);
  const defaultOptions = formAttrValues?.filter((val: any) => val !== undefined && !!val.name) || [];
  const currentPriceUOM = AntForm.useWatch('priceUOM', form);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [fieldFormItems, setFieldFormItems] = useState<IMetadata[]>([]);
  const [disableAdd, setDisableAdd] = useState<boolean>(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.attribute, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: mode === undefined
    }
  );
  const attrValEntityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.attributeValue, pathName: ApiPathNames.Metabench.entity_definition },
    {
      skip: mode === undefined
    }
  );
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allUoMsQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.unitOfMeasure });

  const allAttributeValuesQuery = useGetAttributeValuesByAttributeIdQuery(editedData?.id, { skip: !editedData?.id });
  const [upsertAttr, { isLoading: upsertingAttr }] = useUpsertSetupObjectMutation();
  const [upsertAttrValues] = useUpsertSetupObjectMutation();
  const [deleteAttributeValues] = useDeleteSetupObjectByIdsMutation();

  const onAttrTypeChange = (value: IAttributeType) => {
    setDisableAdd(
      value === IAttributeType.text || value === IAttributeType.number || value === IAttributeType.datetime
    );
    form.setFieldValue('attributeValueFields', [defaultAttributeValue]);
  };

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const kvTagOptions = allKvTagsQuery?.data?.content;
      const valuesOptions: any = {};
      each(kvTagOptions, (option) => {
        valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });
      // const priceUoMOptions = allUoMsQuery.data;
      // let priceUoMOptions = [];
      // if (currentPriceUOM) {
      //   const priceUOMIds = split(currentPriceUOM, ',');
      //   priceUoMOptions = filter(priceUoMOptions, (e) => includes(priceUOMIds, e.id));
      //   if (priceUoMOptions?.length > 1) {
      //     form.setFieldsValue({ priceUom: priceUoMOptions[0]?.id });
      //   }
      // }

      const attrMetadata = getAttributeMetadata({
        attributeId: editedData?.id,
        attributeTypeFormVal,
        entityDef: entityDefQuery?.data,
        onAttrTypeChange: onAttrTypeChange,
        selectionMap: selectOptionsQuery?.data,
        tagOptions: allTagsQuery?.data,
        kvTagOptions,
        valuesOptions,
        priceUoMOptions: allUoMsQuery.data
        // priceUoMOptions
      });
      const attrFields = filter(attrMetadata, (e: IMetadata) => e?.isEditable);
      setFormItems(attrFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allTagsQuery,
    attributeTypeFormVal,
    editedData,
    entityDefQuery,
    selectOptionsQuery,
    allKvTagsQuery,
    allUoMsQuery,
    currentPriceUOM
  ]);

  useEffect(() => {
    if (attrValEntityDefQuery?.isSuccess) {
      const attrValMetadata = getAttrValueMetadata({
        entityDef: attrValEntityDefQuery?.data
      });
      const attrValFields = filter(attrValMetadata, (e: IMetadata) => e?.isEditable);
      setFieldFormItems(attrValFields);
    }
  }, [attrValEntityDefQuery, editedData]);

  useEffect(() => {
    form.setFieldValue('attributeValueFields', [defaultAttributeValue]);
    form.setFieldValue('kvTags', [{ customKey: [], customValues: [] }]);
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      const kvTags = mapToFormKvTags(editedData?.kvTags);
      console.log({ editedData });
      form.setFieldsValue({
        ...editedData,
        priceUom: editedData.priceUOM?.id,
        isActive: editedData.isActive ?? true,
        tags,
        kvTags
      });
      if (allAttributeValuesQuery?.isSuccess && !isEmpty(allAttributeValuesQuery?.data)) {
        const defaultAttrVal = find(allAttributeValuesQuery?.data, (e) => e?.isDefault);
        form.setFieldValue('isDefault', defaultAttrVal?.name);

        if (editedData?.attributeType === 'datetime' && !isEmpty(allAttributeValuesQuery?.data?.[0]?.name)) {
          const _allAttributeValues = JSON.parse(JSON.stringify(allAttributeValuesQuery?.data));
          //Converting time to render
          _allAttributeValues[0].name = dayjs(_allAttributeValues[0].name);
          form.setFieldValue('attributeValueFields', _allAttributeValues);
        } else {
          form.setFieldValue('attributeValueFields', allAttributeValuesQuery?.data);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAttributeValuesQuery, editedData, mode]);

  const handleSubmit = async () => {
    const formValues = form.getFieldsValue();
    const isDefaultValName = formValues?.isDefault;

    const currentAttrValIds = map(allAttributeValuesQuery?.data, (ea) => ea?.id);
    const formAttrValIds = map(formValues?.attributeValueFields, (ea) => ea?.id);
    const deletedAttrValIds = difference(currentAttrValIds, formAttrValIds);
    const kvTags = mapKvTags(allKvTagsQuery?.data?.content, formValues?.kvTags);
    const priceUOM = find(allUoMsQuery.data, (uom) => uom.id === formValues.priceUom);
    let payload = {
      ...editedData,
      ...formValues,
      tags: mapFormTags(allTagsQuery?.data, formValues?.tags),
      kvTags,
      priceUOM
    };
    payload = omit(payload, ['attributeValueFields']);

    const response: any = await upsertAttr({
      pathName: ApiPathNames.Setup.attribute,
      payload: { attributes: [payload] }
    });
    const status = response?.data?.statusCode;

    dispatchResponseMessage({ response, entity: 'Attribute', name: payload?.name });
    if (status === 200 || status === 201) {
      if (isMultipleValuesAllowed()) {
        let attribute = null;
        if (!isEmpty(response?.data?.data)) {
          attribute = response?.data?.data[0];
        }
        await refetchAttributes(attribute?.id, 'attribute');
        const attributeValues: any[] = [];
        each(formValues?.attributeValueFields, (eachVal: any) => {
          attributeValues.push({
            attribute,
            isDefault: eachVal.name === isDefaultValName,
            description: eachVal?.description,
            id: eachVal?.id,
            isActive: eachVal?.isActive,
            name: eachVal?.name
          });
        });
        const attrValuePayload = { attributeValues };

        const upsertAttrValueResponse: any = await upsertAttrValues({
          // getByIdPathName: ApiPathNames.Setup.attributeValue,
          getAllPathName: ApiPathNames.Setup.attributeValue,
          pathName: ApiPathNames.Setup.attributeValue,
          payload: attrValuePayload
        });
        dispatchResponseMessage({ response: upsertAttrValueResponse, entity: 'Attribute-Values', name: payload?.name });

        if (!isEmpty(deletedAttrValIds)) {
          // delete attr values
          await deleteAttributeValues({
            payload: deletedAttrValIds,
            pathName: ApiPathNames.Setup.attributeValue,
            getAllPathName: ApiPathNames.Setup.attributeValue
          });
        }
        await refetchAttributes(attribute?.id, 'attributeValue');
      }
    } else {
      const type = mode === Mode.Create ? 'Create' : 'Update';
      dispatchResponseMessage({
        response: '',
        entity: 'Attribute',
        messageType: 'error',
        name: '',
        errorMessage: (
          <>
            {type} Attribute <b>{formValues.name}</b> failed:: {response?.error?.error}
          </>
        )
      });
    }
    onSubmitSuccess();
    handleClose();
  };

  const refetchAttributes = async (id: string, type: string) => {
    if (id) {
      if (type === 'attribute') {
        await dispatch(
          setupAPI.endpoints.getSetupObject.initiate(
            { pathName: `${ApiPathNames.Setup.attribute}/${id}` },
            { forceRefetch: true }
          )
        );
      }
      if (type === 'attributeValue') {
        await dispatch(attributeAPI.endpoints.getAttributeValuesByAttributeId.initiate(id, { forceRefetch: true }));
      }
    }
  };

  const isMultipleValuesAllowed = useCallback(() => {
    return attributeTypeFormVal === FieldDataTypes.checkbox || attributeTypeFormVal === FieldDataTypes.picklist;
  }, [attributeTypeFormVal]);

  const getFormItems = () => {
    const type = attributeTypeFormVal === FieldDataTypes.number ? FieldDataTypes.inputNumber : FieldDataTypes.input;
    return [
      { ...find(fieldFormItems, (e) => e?.name === 'name'), type } as IMetadata,
      find(formItems, (e) => e?.name === 'isActive') as IMetadata,
      find(formItems, (e) => e?.name === 'description') as IMetadata
    ];
  };

  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  return (
    <ModalForm
      title={
        <>
          Attribute
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
      fields={formItems}
      form={form}
      mode={mode}
      open={open}
      onCancel={handleClose}
      onSubmit={handleSubmit}
      submitting={upsertingAttr}
    >
      {attributeTypeFormVal && isMultipleValuesAllowed() && (
        <>
          <DynamicForm
            disableAdd={disableAdd}
            form={form}
            title="Values"
            listName="attributeValueFields"
            fields={getFormItems()}
            onFinish={handleSubmit}
          />
          <Divider />
          <Row>
            <Col span={12}>
              <GenericFormItem
                // hideLabel
                field={{
                  span: 12,
                  type: FieldDataTypes.picklist,
                  label: 'Default Value',
                  name: 'isDefault',
                  hide: true,
                  isEditable: true,
                  isViewable: false,
                  isDisabled: false,
                  options: defaultOptions,
                  optionsKeyField: 'name',
                  optionsNameField: 'name',
                  rules: [{ required: true }]
                }}
              />
            </Col>
          </Row>
        </>
      )}
    </ModalForm>
  );
};

export default AttributeFormModal;
