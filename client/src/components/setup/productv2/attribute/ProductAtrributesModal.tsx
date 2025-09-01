import React from 'react';

import { ModalProps } from 'antd';
import { find, isEmpty, map } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { getColumn } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useDeleteSetupObjectByIdsMutation,
  useGetAllSetupObjectsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { IProduct } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

export type ProductAtrributesModalProps = ModalProps & {
  product: IProduct;
};
export const ProductAtrributesModal: React.FC<ProductAtrributesModalProps> = ({ product, ...modalProps }) => {
  // STATES
  const [selected, setSelected] = React.useState<IGroupTemplate[]>([]);

  // QUERIES
  const allAttrGrpsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_ag });
  const attributeGrpAssocsQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${product.id}` },
    { refetchOnMountOrArgChange: true }
  );
  const [postSetupObject, { isLoading: posting }] = usePostSetupObjectMutation();
  const [deleteSetupObjectById, { isLoading: deleting }] = useDeleteSetupObjectByIdsMutation();

  // EFFECTS
  React.useEffect(() => {
    if (allAttrGrpsQuery.isSuccess && attributeGrpAssocsQuery.isSuccess) {
      const attributeGroups = map(attributeGrpAssocsQuery.data?.attributeGroups, (agTemplate) =>
        find(allAttrGrpsQuery.data, (ag) => ag.id == agTemplate.groupTemplateId)
      );
      setSelected(attributeGroups);
    }
    // setStateValue
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAttrGrpsQuery, attributeGrpAssocsQuery]);

  // METHODS
  const onSave = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const initialAGsId = map(attributeGrpAssocsQuery.data?.attributeGroups, 'groupTemplateId');
    if (!isEmpty(initialAGsId)) {
      await deleteSetupObjectById({
        pathName: ApiPathNames.Setup.groupAssociations_by_associationIds,
        payload: initialAGsId
      });
    }
    if (!isEmpty(selected)) {
      const payload = map(selected, (ag) => ({
        parentId: product.id,
        childId: ag.id,
        parentObject: 'Product',
        childObject: 'AttributeGroup'
      }));
      const associationResp: any = await postSetupObject({
        pathName: ApiPathNames.Setup.groupAssociation,
        payload
      });
      dispatchResponseMessage({ response: associationResp, entity: 'Product-Attribute-Groups', type: 'save' });
      modalProps.onCancel?.(e);
    }
  };

  return (
    <Modal
      title="Product Attributes"
      open
      width={880}
      okText="Save"
      okButtonProps={{ loading: posting || deleting, onClick: onSave }}
      {...modalProps}
    >
      <div className="h-[400px]">
        <CommonDragDropGrids
          entityName="AG"
          dragDropData={allAttrGrpsQuery.data}
          selectedRows={selected}
          uniqueFieldName="id"
          setSelectedRows={setSelected}
          dropGridColumns={[getColumn('name', 'Associated AGs', 150)]}
          sourceGridColumns={[getColumn('name', 'Available AGs', 150)]}
        />
      </div>
    </Modal>
  );
};
