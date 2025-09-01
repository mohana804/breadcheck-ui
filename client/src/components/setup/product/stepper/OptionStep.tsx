'use client';
import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Flex, message, theme } from 'antd';
import { each, find, isEmpty, map } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
// import Loading from '@/components/common/loading/Loading';
import StepButtons from '@/components/common/StepButtons';
import { getColumn } from '@/components/common/table/tableHelper';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { mapEntityIcon } from '@/helpers/common/icon';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { IGroupTemplate } from '@/types/setup/group';
// import { IOptionGroup } from '@/types/setup/optionGroup';
import { IProduct, StepType } from '@/types/setup/product';

import OptionGroupFormModal from '../../optionGroup/FormModal';
// import OptionForm from '../form/OptionForm';

type Props = {
  currentStep: number;
  optionGrpTemplate?: IGroupTemplate;
  product: IProduct;
  stepsCount: number;
  // eslint-disable-next-line no-unused-vars
  handleStepChange?: (action: string, type: string) => any;
  onCancel: () => any;
  setTitle?: React.Dispatch<React.SetStateAction<string[]>>;
};

const OptionStep: React.FC<Props> = ({
  currentStep,
  optionGrpTemplate,
  // product,
  stepsCount,
  handleStepChange,
  onCancel,
  setTitle
}) => {
  const { token }: any = theme.useToken();

  const [openForm, setOpenForm] = useState(false);
  const [rowData, setRowData] = useState<IGroupTemplate[]>([]);
  const [associatedOptionGrps, setAssociatedOptionGrps] = useState<IGroupTemplate[]>([]);
  const [initialAttrGrps, setInitialAttrGrps] = useState<string[]>([]);

  const allOptionGroupsQuery = useGetAllSetupObjectsQuery({
    pathName: ApiPathNames.Setup.groupTemplate_by_type_og
  });
  const optionGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${optionGrpTemplate?.id}` },
    { skip: !optionGrpTemplate?.id, refetchOnMountOrArgChange: true }
  );
  const [upsertGroupAssoc, { isLoading: upsertingGroupAssoc }] = usePostSetupObjectMutation();
  const [deleteGroupAssoc, { isLoading: deletingGroupAssoc }] = useDeleteSetupObjectByIdsMutation();

  // console.log({ optionGrpTemplate });

  useEffect(() => {
    if (allOptionGroupsQuery?.isSuccess) {
      setRowData(allOptionGroupsQuery?.data);
    }
  }, [allOptionGroupsQuery]);

  useEffect(() => {
    if (optionGrpAssocsQuery.data) {
      const associatedOGs = map(optionGrpAssocsQuery.data?.optionGroups, (agTemplate) =>
        find(allOptionGroupsQuery.data, (ag) => ag.id == agTemplate.groupTemplateId)
      );
      setAssociatedOptionGrps(associatedOGs);
      setInitialAttrGrps(map(associatedOGs, (ag) => ag.id));
    }
  }, [allOptionGroupsQuery, optionGrpAssocsQuery]);

  const handleNextStep = async () => {
    if (!isEmpty(initialAttrGrps)) {
      await deleteGroupAssoc({
        pathName: ApiPathNames.Setup.groupAssociations_by_associationIds,
        payload: initialAttrGrps
      });
    }
    const payload: any[] = [];
    if (!optionGrpTemplate) {
      message.error('Template data not available');
      return;
    }
    each(associatedOptionGrps, (optionGrp) => {
      payload.push({
        parentId: optionGrpTemplate?.id,
        childId: optionGrp.id,
        parentObject: 'Bundle',
        childObject: 'OptionGroup'
      });
    });
    // const response: any = await Promise.all(associations);
    const associationResp: any = await upsertGroupAssoc({
      pathName: ApiPathNames.Setup.groupAssociation,
      payload
    });
    // console.log("payload:: ", payload);
    dispatchResponseMessage({ response: associationResp, entity: 'Product-Options', type: 'save' });
    onCancel();
  };

  const cellRenderer = (params: any) => {
    const { type, name } = params.data;
    const IconComponent = mapEntityIcon({
      entity: type,
      token
    });
    return (
      <Flex gap={8}>
        {IconComponent}
        {name}
      </Flex>
    );
  };

  const handleCancel = () => {
    setOpenForm(false);
    setTitle?.((prev) => prev.filter((t) => t !== 'Add Option Groups'));
  };

  const handleCreateOptionGroupSuccess = (template: IGroupTemplate) => {
    console.log({ template });
    allOptionGroupsQuery.refetch();
    setAssociatedOptionGrps((prev) => [template, ...prev]);
  };

  return (
    <>
      <OptionGroupFormModal
        mode={Mode.Create}
        open={openForm}
        onClose={handleCancel}
        onSubmitSuccess={handleCreateOptionGroupSuccess}
      />
      <div className="mb-3" style={{ height: 'calc(100% - 36px - 12px)' }}>
        <CommonDragDropGrids
          entityName="option"
          dragDropData={rowData}
          sourceGridColumns={[getColumn('name', 'Available Options', 150, cellRenderer)]}
          dropGridColumns={[getColumn('name', 'Associated Options', 150, cellRenderer)]}
          selectedRows={associatedOptionGrps}
          setSelectedRows={setAssociatedOptionGrps}
          uniqueFieldName="id"
          customBtn={{
            side: 'right',
            icon: <PlusOutlined />,
            onClick: () => setOpenForm(true),
            label: 'Add Option Group'
          }}
        />
      </div>
      <StepButtons
        nextText={currentStep === stepsCount - 1 ? 'Save' : 'Next'}
        onBack={handleStepChange ? () => handleStepChange('back', StepType.Options) : undefined}
        onNext={handleNextStep}
        onCancel={onCancel}
        loading={upsertingGroupAssoc || deletingGroupAssoc}
      />
    </>
  );
};

export default OptionStep;
