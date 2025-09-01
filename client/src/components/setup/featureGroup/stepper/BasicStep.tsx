'use client';
import React, { useEffect, useState } from 'react';

import { Form as AntForm } from 'antd';
import { each, isEmpty, map } from 'lodash';

import Form from '@/components/common/form/Form';
import Loading from '@/components/common/loading/Loading';
import { getFeatureGroupMetadata } from '@/components/common/metadata/setup';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata, ITag } from '@/types/common';
import { Mode } from '@/types/modal';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct, ProductType } from '@/types/setup/product';
import { mapToFormKvTags } from '@/utils/tag';

import ProductModalForm from '../../product/ProductModalForm';

type Props = {
  mode: Mode;
  onCancel: () => any;
  onNextStep: () => any;
  featureGroupTemplate?: IGroupTemplate;
  setFeatureGrp?: React.Dispatch<React.SetStateAction<any>>;
};

const BasicStep: React.FC<Props> = ({ onCancel, onNextStep, featureGroupTemplate, setFeatureGrp }) => {
  const [form] = AntForm.useForm();

  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.featureGroup,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const allFXTemplatesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_fx });
  // fetch FG-FX group-assc
  const fetureGroupAssociationsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_childId}/${featureGroupTemplate?.id}` },
    { skip: !featureGroupTemplate?.id }
  );

  const [postSetupObject, { isLoading: upserting }] = usePostSetupObjectMutation();

  const [allFields, setAllFields] = useState<IMetadata[]>([]);
  const [openProductForm, setOpenProductForm] = useState(false);

  useEffect(() => {
    if (fetureGroupAssociationsQuery.isSuccess) {
      const asscFeatureXGrpTemplate = fetureGroupAssociationsQuery.data?.[0];
      form.setFieldsValue({
        ...featureGroupTemplate,
        featureXTemplateId: asscFeatureXGrpTemplate?.parentId,
        tags: map(featureGroupTemplate?.tags, (each: ITag) => each?.name),
        kvTags: mapToFormKvTags(featureGroupTemplate?.kvTags)
      });
      if (featureGroupTemplate === undefined) {
        form.resetFields();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetureGroupAssociationsQuery, featureGroupTemplate]);

  useEffect(() => {
    // if (entityDefQuery.isSuccess) {
    const kvTagOptions = allKvTagsQuery?.data?.content;
    const valuesOptions: any = {};
    each(kvTagOptions, (option) => {
      valuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
    });

    const metadata = getFeatureGroupMetadata({
      entityDef: entityDefQuery.data,
      tagOptions: allTagsQuery?.data,
      productOptions: allFXTemplatesQuery.data,
      onAddParentProduct: () => setOpenProductForm(true),
      kvTagOptions,
      valuesOptions
    });
    setAllFields(metadata.filter((field) => field.isEditable));
  }, [entityDefQuery, allFXTemplatesQuery, allTagsQuery, allKvTagsQuery]);

  const handleFinish = async (values: any) => {
    // upsert group-template record for FeatureGroup type
    const fgTemplateResp: any = await postSetupObject({
      pathName: ApiPathNames.Setup.groupTemplate,
      payload: [
        {
          ...featureGroupTemplate,
          type: ProductType.FeatureGroup,
          name: values.name
        }
      ]
    });

    const upsertFGSuccess = dispatchResponseMessage({
      entity: 'Feature Group',
      name: values?.name,
      response: fgTemplateResp
    });

    // upsert group-association record for FG-FX
    const featureGrpData = fgTemplateResp.data?.[0];
    if (upsertFGSuccess && featureGrpData) {
      if (setFeatureGrp) {
        setFeatureGrp({
          ...values,
          ...featureGrpData
        });
      }

      // create the FG-FX assc record only once
      if (isEmpty(fetureGroupAssociationsQuery.data)) {
        await postSetupObject({
          pathName: ApiPathNames.Setup.groupAssociation,
          payload: [
            {
              parentId: values?.featureXTemplateId,
              childId: featureGrpData.id,
              parentObject: 'FeatureX',
              childObject: 'FeatureGroup'
            }
          ]
        });

        dispatchResponseMessage({
          response: '',
          entity: 'Feature Group',
          messageType: 'info',
          name: '',
          infoMessage: <>Saved Feature Group-FeatureX association successfully.</>
        });
      }
      onNextStep();
    }
  };

  const handleUpdateProduct = (product: IProduct) => {
    allFXTemplatesQuery.refetch();
    form.setFieldsValue({
      ...featureGroupTemplate,
      productId: product.id
    });
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <>
      <ProductModalForm
        mode={Mode.Create}
        open={openProductForm}
        product={null}
        onClose={() => setOpenProductForm(false)}
        onRefetch={allFXTemplatesQuery.refetch}
        onCallbacks={handleUpdateProduct}
      />

      {(allFXTemplatesQuery.isFetching || upserting) && <Loading />}
      <Form
        form={form}
        fields={allFields}
        onFinish={handleFinish}
        onCancel={handleCancel}
        //onValuesChange={handleValuesChange}
        submitText="Next"
        submitting={upserting}
      />
    </>
  );
};

export default BasicStep;
