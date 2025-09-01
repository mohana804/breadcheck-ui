'use client';
import React, { useEffect, useState } from 'react';

import { each, find, isEmpty, map } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import Loading from '@/components/common/loading/Loading';
import { getColumn } from '@/components/common/table/tableHelper';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation,
  useUpsertSetupObjectMutation
} from '@/redux/actions';
import { IAttribute } from '@/types/setup';
import { IProduct, StepType } from '@/types/setup/product';

import StepButtons from '../../../common/StepButtons';
import AttributeGroupForm from '../form/AttributeGroupForm';

type Props = {
  currentStep: number;
  pli?: any;
  product: IProduct;
  stepsCount: number;
  onCancel: () => any;
  // eslint-disable-next-line no-unused-vars
  handleStepChange?: (action: string, type: string) => any;
  setTitle?: React.Dispatch<React.SetStateAction<string[]>>;
};

const AttributeStep: React.FC<Props> = ({ currentStep, product, stepsCount, onCancel, handleStepChange, setTitle }) => {
  const [addAGFormOpen, setAddAGFormOpen] = useState(false);
  const [associatedAttrGrps, setAssociatedAttGrps] = useState<any>([]);
  const [initialAttrGrps, setInitialAttrGrps] = useState<string[]>([]);

  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
  const attributeGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${product?.id}` },
    { skip: !product?.id, refetchOnMountOrArgChange: true }
  );

  const [upsertAG] = useUpsertSetupObjectMutation();
  const [upsertGroupAssoc, { isLoading: upsertingGroupAssoc }] = usePostSetupObjectMutation();
  const [upsertAGTemplate, { isLoading: upsertingAGTemplate }] = usePostSetupObjectMutation();
  const [deleteGroupAssoc, { isLoading: deletingGroupAssoc }] = useDeleteSetupObjectByIdsMutation();

  useEffect(() => {
    if (attributeGrpAssocsQuery?.isSuccess) {
      const attrGrps = map(attributeGrpAssocsQuery.data?.attributeGroups, (agTemplate) =>
        find(allAttrGrpsQuery.data, (ag) => ag.id == agTemplate.groupTemplateId)
      );
      setAssociatedAttGrps(attrGrps);
      setInitialAttrGrps(map(attrGrps, (ag) => ag.id));
    }
  }, [allAttrGrpsQuery, attributeGrpAssocsQuery]);

  const handleCancel = () => {
    setAddAGFormOpen(false);
    setTitle?.((prev) => prev.filter((t) => t !== 'Add Attribute Group'));
  };

  const handleNextStep = async () => {
    if (!isEmpty(initialAttrGrps)) {
      await deleteGroupAssoc({
        pathName: ApiPathNames.Setup.groupAssociations_by_associationIds,
        payload: initialAttrGrps
      });
    }
    const payload: any[] = [];
    each(associatedAttrGrps, (ag) => {
      payload.push({
        parentId: product?.id,
        childId: ag.id,
        parentObject: 'Product',
        childObject: 'AttributeGroup'
      });
    });
    // const response: any = await Promise.all(associations);
    const associationResp: any = await upsertGroupAssoc({
      pathName: ApiPathNames.Setup.groupAssociation,
      payload
    });
    // console.log("payload:: ", payload);
    dispatchResponseMessage({ response: associationResp, entity: 'Product-Attribure Groups', type: 'save' });
    if (handleStepChange) {
      handleStepChange('next', StepType.Attributes);
    } else {
      onCancel();
    }
  };

  const handleSubmitAddAG = async (values: any) => {
    const templateResponse: any = await upsertAGTemplate({
      pathName: ApiPathNames.Setup.groupTemplate,
      payload: [{ ...values, type: 'AttributeGroup', name: values.name }]
    });

    const isSuccess = dispatchResponseMessage({
      response: templateResponse,
      entity: 'Attribute Group',
      name: values?.name
    });

    if (isSuccess && !isEmpty(templateResponse?.data)) {
      let payload = {
        ...values,
        attributeIds: values.attributesassociatedAttributes.map((attribute: IAttribute) => attribute.id),
        groupTemplateId: templateResponse?.data?.[0]?.id
      };
      await upsertAG({
        getAllPathName: ApiPathNames.Setup.attributeGroup,
        pathName: ApiPathNames.Setup.attributeGroup,
        payload
      });
      handleCancel();
    }
  };

  return addAGFormOpen ? (
    <>
      {(upsertingGroupAssoc || upsertingAGTemplate || deletingGroupAssoc) && <Loading />}
      <AttributeGroupForm onCancel={handleCancel} onSubmit={handleSubmitAddAG} />
    </>
  ) : (
    <>
      <div className="mb-3" style={{ height: 'calc(100% - 36px - 12px)' }}>
        <CommonDragDropGrids
          entityName="AG"
          onClickAdd={() => setAddAGFormOpen(true)}
          dragDropData={allAttrGrpsQuery.data}
          selectedRows={associatedAttrGrps}
          uniqueFieldName="id"
          sourceGridColumns={[getColumn('name', 'Available AGs', 150)]}
          setSelectedRows={setAssociatedAttGrps}
          dropGridColumns={[getColumn('name', 'Associated AGs', 150)]}
        />
      </div>
      <StepButtons
        loading={upsertingGroupAssoc}
        nextText={currentStep === stepsCount - 1 ? 'Save' : 'Next'}
        onBack={handleStepChange ? () => handleStepChange('back', StepType.Attributes) : undefined}
        onNext={handleNextStep}
        onCancel={onCancel}
      />
    </>
  );
};

export default AttributeStep;
