import React from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { startCase } from 'lodash';

import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import usePermissions from '@/hooks/usePermissions';
import {
  useDeleteApprovalProcessByIdMutation,
  useDeleteSetupObjectByIdMutation,
  useDeleteSetupObjectByIdsMutation
} from '@/redux/actions';
import { Mode } from '@/types/modal';
import { PermissionType } from '@/types/permissions';
import { SetupRenderType } from '@/types/setup';

import ApprovalProcessModalForm from './approval/ApprovalModalForm';
import AttributeFormModal from './attribute/FormModal';
import AttributeGroupFormModal from './attributeGroup/FormModal';
import CategoryModal from './category/CategoryModal';
import FeatureGroupModalForm from './featureGroup/FeatureGroupModalForm';
import FeatureOfferingForm from './featureOffering/FormModal';
import { setupTypeMapPath } from './helper';
import OptionGroupFormModal from './optionGroup/FormModal';
import PriceGroupModalForm from './priceGroup/PriceGroupModalForm';
import PriceRecipeModalForm from './priceRecipe/PriceRecipeForm';
import ProductRuleModalForm from './productRule/ProductRuleModalForm';
import RecordTypeFormModal from './recordType/FormModal';
import UoMModal from './uom/UoMModal';
import UoMCModal from './uomc/UoMCModal';
import ModalConfirm from '../common/modal/ModalConfirm';
import { CommonPageHeadingProps } from '../common/page/CommonPageHeading';
import CommonPageLayout from '../common/page/CommonPageLayout';

type Props = {
  error: any;
  children: React.ReactNode;
  modalState?: { mode: Mode; data?: any; entity: SetupRenderType };
  headingProps: CommonPageHeadingProps;
  onReload: () => any;
  onCloseModal: () => any;
  onAddSetupEntity?: () => any;
};

const CommonSetupLayout: React.FC<Props> = ({
  error,
  children,
  modalState,
  headingProps,
  onReload,
  onCloseModal,
  onAddSetupEntity
}) => {
  const [deleteReq, { isLoading: deletingApprovalProcess }] = useDeleteApprovalProcessByIdMutation();
  const [deleteSetupEntity, { isLoading: deletingSetupEntity }] = useDeleteSetupObjectByIdsMutation();
  const [deleteCategory, { isLoading: deletingCategory }] = useDeleteSetupObjectByIdMutation();
  const { entityPermission } = usePermissions(headingProps.entityName);

  const handleConfirmDelete = async () => {
    if (modalState) {
      const { entity, data } = modalState;
      let response: any;

      if (entity == SetupRenderType.Approval) {
        response = await deleteReq(data.id);
      } else if (entity == SetupRenderType.Category) {
        response = await deleteCategory({
          id: data?.id,
          pathName: ApiPathNames.Setup.category,
          getAllPathName: ApiPathNames.Setup.category
        });
      } else if (Object.keys(setupTypeMapPath).includes(entity)) {
        const { pathName, getAllPathName } = setupTypeMapPath[entity];
        if ([SetupRenderType.OptionGroup, SetupRenderType.FeatureGroup].includes(entity)) {
          response = await deleteSetupEntity({
            payload: [data?.id],
            pathName: ApiPathNames.Setup.groupTemplate,
            getAllPathName
          });
        } else {
          response = await deleteSetupEntity({ payload: [data?.id], pathName, getAllPathName });
        }
      } else {
        throw new Error('Entity is not handled properly');
      }

      dispatchResponseMessage({ response, entity: startCase(entity), name: data?.name, type: 'delete' });
      onReload();
      onCloseModal();
      headingProps.onBack?.();
    }
  };

  const commonProps = (entity: SetupRenderType) => ({
    mode: modalState?.mode as Mode,
    open: !!modalState && modalState.mode !== Mode.Delete && modalState.entity === entity,
    onClose: onCloseModal,
    editedData: modalState?.data
  });

  const modalComponents: any = {
    [SetupRenderType.Attribute]: (
      <AttributeFormModal
        key={'Attribute-modal'}
        {...commonProps(SetupRenderType.Attribute)}
        onSubmitSuccess={onReload}
      />
    ),
    [SetupRenderType.OptionGroup]: (
      <OptionGroupFormModal
        key={'Option-group-modal'}
        {...commonProps(SetupRenderType.OptionGroup)}
        onSubmitSuccess={onReload}
      />
    ),
    [SetupRenderType.AttributeGroup]: (
      <AttributeGroupFormModal
        key={'Attribute-group-modal'}
        {...commonProps(SetupRenderType.AttributeGroup)}
        onSubmitSuccess={onReload}
      />
    ),
    [SetupRenderType.Approval]: (
      <ApprovalProcessModalForm key={'Approval-process-modal'} {...commonProps(SetupRenderType.Approval)} />
    ),
    [SetupRenderType.FeatureGroup]: (
      <FeatureGroupModalForm
        key={'Feature-group-modal'}
        {...commonProps(SetupRenderType.FeatureGroup)}
        onRefetchData={onReload}
      />
    ),
    [SetupRenderType.FeatureOffering]: (
      <FeatureOfferingForm
        key={'Feature-offering-modal'}
        {...commonProps(SetupRenderType.FeatureOffering)}
        onSubmitSuccess={onReload}
      />
    ),
    [SetupRenderType.Category]: (
      <CategoryModal key={'Category-modal'} {...commonProps(SetupRenderType.Category)} onSubmitSuccess={onReload} />
    ),
    [SetupRenderType.PriceGroup]: (
      <PriceGroupModalForm key={'Price-group-modal'} {...commonProps(SetupRenderType.PriceGroup)} />
    ),
    [SetupRenderType.PriceRecipe]: (
      <PriceRecipeModalForm key={'Price-reccipe-modal'} {...commonProps(SetupRenderType.PriceRecipe)} />
    ),
    [SetupRenderType.UnitOfMeasure]: (
      <UoMModal key={'Unit-of-Measure-modal'} {...commonProps(SetupRenderType.UnitOfMeasure)} />
    ),
    [SetupRenderType.UnitOfMeasureConversion]: (
      <UoMCModal key={'Unit-of-Measure-modal'} {...commonProps(SetupRenderType.UnitOfMeasureConversion)} />
    ),
    [SetupRenderType.ProductRule]: (
      <ProductRuleModalForm
        key={'product-dimerule-modal'}
        {...commonProps(SetupRenderType.ProductRule)}
        onSubmitSuccess={onReload}
      />
    ),
    [SetupRenderType.RecordType]: (
      <RecordTypeFormModal
        key={'record-type-modal'}
        {...commonProps(SetupRenderType.RecordType)}
        onSubmitSuccess={onReload}
      />
    )
  };
  return (
    <CommonPageLayout
      error={error}
      headingProps={{
        //disablePermissions: true,
        ...(onAddSetupEntity && entityPermission?.permissionTypes?.includes(PermissionType.CREATE)
          ? {
              buttons: [
                <Button
                  key="addCrmEntityButton"
                  size="large"
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={onAddSetupEntity}
                >
                  {startCase(headingProps.entityName)}
                </Button>
              ]
            }
          : {}),
        ...headingProps
      }}
      modals={[
        modalState?.entity && modalComponents[modalState?.entity],
        modalState?.mode === Mode.Delete && (
          <ModalConfirm
            key={'Confirm-Delete-Setup-Entity'}
            type="Delete"
            loading={deletingSetupEntity || deletingApprovalProcess || deletingCategory}
            open={modalState?.mode === Mode.Delete}
            name={modalState?.data?.name || 'Unknown'}
            entity={modalState?.entity || SetupRenderType.Approval}
            onCancel={onCloseModal}
            onConfirm={handleConfirmDelete}
          />
        )
      ]}
    >
      {children}
    </CommonPageLayout>
  );
};

export default CommonSetupLayout;
