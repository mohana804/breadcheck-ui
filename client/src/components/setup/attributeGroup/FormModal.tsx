import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { each, filter, isEmpty, map } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { getAttributeGroupMetadata } from '@/components/common/metadata/setup';
import ModalForm from '@/components/common/modal/ModalForm';
import TitleDivider from '@/components/common/modal/TitleDivider';
import { getColumn } from '@/components/common/table/tableHelper';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllSetupObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IAttribute } from '@/types/setup/attribute';
import { mapFormTags, mapKvTags, mapToFormKvTags } from '@/utils/tag';

type Props = {
  editedData: any;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  // eslint-disable-next-line no-unused-vars
  onSubmitSuccess?: (response?: any) => any;
};

const AttributeGroupFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmitSuccess } = props;

  const [form] = AntForm.useForm<any>();

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [allAttributeOptions, setAllAttributeOptions] = useState<IAttribute[]>([]);
  const [associatedAttributes, setAssociatedAttributes] = useState<any>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.attributeGroup, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: !mode }
  );
  const allAttributesQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.attribute });
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const associatedOptionsQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.attributeGroup_groupTemplate}/${editedData?.id}`
    },
    { skip: !editedData?.id }
  );
  const [upsertAG, { isLoading: upsertingAG }] = useUpsertSetupObjectMutation();
  const [upsertAGTemplate, { isLoading: upsertingAGTemplate }] = usePostSetupObjectMutation();

  useEffect(() => {
    form.setFieldValue('kvTags', [{ customKey: [], customValues: [] }]);
    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      const kvTags = mapToFormKvTags(editedData?.kvTags);
      form.setFieldsValue({
        ...editedData,
        isActive: editedData?.isActive !== undefined ? editedData?.isActive : true,
        tags,
        kvTags
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, mode]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      const kvTagOptions = allKvTagsQuery?.data?.content;
      const valuesOptions: any = {};
      each(kvTagOptions, (option) => {
        valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });

      let editFields = [];
      const metadata = getAttributeGroupMetadata({
        entityDef: entityDefQuery?.data,
        tagOptions: allTagsQuery?.data,
        kvTagOptions,
        valuesOptions
      });
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, entityDefQuery, selectOptionsQuery, allTagsQuery, allKvTagsQuery]);

  useEffect(() => {
    if (allAttributesQuery?.isSuccess) {
      setAllAttributeOptions(allAttributesQuery?.data);
    }
  }, [allAttributesQuery]);

  useEffect(() => {
    if (associatedOptionsQuery.isSuccess) {
      setAssociatedAttributes(associatedOptionsQuery.data.attributes);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [associatedOptionsQuery]);

  const handleSubmit = async (values: any) => {
    const templateResponse: any = await upsertAGTemplate({
      pathName: ApiPathNames.Setup.groupTemplate,
      payload: [{ ...editedData, id: editedData?.id, type: 'AttributeGroup', name: values.name }]
    });

    const isSuccess = dispatchResponseMessage({
      response: templateResponse,
      entity: 'Attribute Group',
      name: values?.name
    });

    if (isSuccess && !isEmpty(templateResponse?.data)) {
      let payload = {
        //attributes: associatedAttributes,
        attributeIds: associatedAttributes.map((attribute: IAttribute) => attribute.id),
        ...editedData,
        ...values,
        groupTemplateId: templateResponse?.data?.[0]?.id,
        tags: mapFormTags(allTagsQuery?.data, values?.tags),
        kvTags: mapKvTags(allKvTagsQuery?.data?.content, values?.kvTags)
      };
      const response: any = await upsertAG({
        // getByIdPathName: ApiPathNames.Setup.attributeGroup,
        getAllPathName: ApiPathNames.Setup.attributeGroup,
        pathName: ApiPathNames.Setup.attributeGroup,
        payload
      });

      dispatchResponseMessage({ response, entity: 'Attribute Group', name: payload?.name });
      onSubmitSuccess?.(payload);
      handleCloseModal();
    }
  };

  const handleCloseModal = () => {
    onClose();
    form.resetFields();
    setAssociatedAttributes([]);
  };

  return (
    <ModalForm
      title={
        <>
          AttributeGroup
          <TitleDivider type="vertical" />
          {mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`}
        </>
      }
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      onCancel={handleCloseModal}
      onSubmit={handleSubmit}
      submitting={upsertingAGTemplate || upsertingAG}
    >
      {allAttributesQuery?.isSuccess && (
        <>
          <Title className="mb-2">
            <b>Associated Attributes</b>
          </Title>
          <div className="h-[400px] mb-3">
            <CommonDragDropGrids
              entityName="Attribute"
              dragDropData={allAttributeOptions}
              selectedRows={associatedAttributes}
              setSelectedRows={setAssociatedAttributes}
              uniqueFieldName="id"
              dropGridColumns={[getColumn('name', 'Associated Attributes')]}
              sourceGridColumns={[getColumn('name', 'Available Attributes')]}
            />
          </div>
        </>
      )}
    </ModalForm>
  );
};

export default AttributeGroupFormModal;
