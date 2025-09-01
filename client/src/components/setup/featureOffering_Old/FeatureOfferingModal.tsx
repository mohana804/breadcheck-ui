/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Form as AntdForm } from 'antd';
import { find, isEmpty, map } from 'lodash';

import { DetailRendererItem } from '@/components/common/DetailRenderer';
import Form from '@/components/common/form/Form';
import { getFeatureMetadata } from '@/components/common/metadata/setup';
import { getFeatureOfferingMetadata_Old } from '@/components/common/metadata/setup/featureOffering';
import { generateModalTitle } from '@/components/common/modal/helper';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppDispatch from '@/hooks/useAppDispatch';
import { useGetSetupObjectQuery } from '@/redux/actions';
import setupAPI, { usePostSetupObjectMutation } from '@/redux/actions/setupAPI';
import { ITag } from '@/types/common';
import { Mode } from '@/types/modal';
import { IProduct } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { mapToFormKvTags } from '@/utils/tag';

import ProductModalForm from '../product/ProductModalForm';

type Props = {
  mode: Mode;
  editedData?: IGroupTemplate;
  onClose: () => void;
  onRefetchData?: () => void;
  onNextStep: () => any;
};
const FeatureOfferingModalOld: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, onClose, onRefetchData } = props;
  const dispatch = useAppDispatch();

  const [form] = AntdForm.useForm();
  const currentFOTemplateId = AntdForm.useWatch('foTemplateId', form);

  const gridApiRef = React.useRef<GridApi | null>(null);

  const [features, setFeatures] = useState<IProduct[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<IProduct[]>([]);
  const [somethingChanged, setSomethingChanged] = useState(false);
  // const [currentFGTemplateId, setCurrentFGTemplateId] = useState<string>();
  const [openProductForm, setOpenProductForm] = useState(false);
  useState;
  const [currentFOTemplateData, setCurrentFOTemplateData] = useState<IGroupTemplate>();
  const [currentFXTemplateData, setCurrentFXTemplateData] = useState<IGroupTemplate>();

  const allFOTemplatesQuery = useGetSetupObjectQuery({ pathName: ApiPathNames.Setup.groupTemplate_by_type_fo });
  // to fetch FO-FX group-assc
  const foToFxGrpAssocQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.groupAssociation_by_childId}/${currentFOTemplateId}` },
    { skip: !currentFOTemplateId }
  );

  const ftrOfferingByFtrGrpTemplateIdQuery = useGetSetupObjectQuery(
    { pathName: `${ApiPathNames.Setup.featureOffering_groupTemplate}/${editedData?.id}` },
    { skip: !editedData }
  );
  const [filterPLIs, { isLoading: loadingPLIs }] = usePostSetupObjectMutation();

  const [postSetupObject] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      if (currentFOTemplateId) {
        const foTemplate = find(allFOTemplatesQuery.data, (e) => e?.id === currentFOTemplateId);
        setCurrentFOTemplateData(foTemplate);
        const foToFxAssocData = foToFxGrpAssocQuery.data?.[0];
        console.log({ foTemplate });
        console.log({ foToFxAssocData });
        const fxTemplateDataResp: any = await dispatch(
          setupAPI.endpoints.getSetupObject.initiate(
            {
              pathName: `${ApiPathNames.Setup.groupTemplate}/${foToFxAssocData?.parentId}`
            },
            { forceRefetch: true }
          )
        );
        console.log({ fxTemplateDataResp });

        setCurrentFXTemplateData(fxTemplateDataResp.data);
        if (foTemplate && foToFxAssocData?.parentId) {
          // fetch FX-FG group-assc by FX templatyeId
          const groupAssocsResp: any = await dispatch(
            setupAPI.endpoints.getSetupObject.initiate(
              {
                pathName: `${ApiPathNames.Setup.groupAssociation_by_parentId}/${foToFxAssocData.parentId}`
              },
              { forceRefetch: true }
            )
          );
          console.log(groupAssocsResp.data);
          if (groupAssocsResp.data) {
            // setCurrentFGTemplateId(groupAssocsResp.data?.featureGroups?.[0]?.groupTemplateId);
            const featureIds = groupAssocsResp.data?.featureGroups?.[0]?.features;
            console.log(featureIds);

            if (!isEmpty(featureIds)) {
              const pliByProdsRes: any = await filterPLIs({
                pathName: ApiPathNames.Setup.priceListItem_by_productIds,
                payload: featureIds
              });
              setFeatures(pliByProdsRes.data);
            }
          }
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allFOTemplatesQuery, currentFOTemplateId, foToFxGrpAssocQuery]);

  useEffect(() => {
    if (editedData) {
      console.log({ editedData });

      form.setFieldsValue({
        ...editedData,
        foTemplateId: editedData?.id,
        tags: map(editedData?.tags, (each: ITag) => each?.name),
        kvTags: mapToFormKvTags(editedData?.kvTags)
      });
      if (editedData === undefined) {
        form.resetFields();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData]);

  const handleSubmit = async (values: any) => {
    const foTemplateResp: any = await postSetupObject({
      pathName: ApiPathNames.Setup.groupTemplate,
      payload: [
        {
          ...currentFOTemplateData,
          type: 'FeatureOffering'
        }
      ]
    });

    const upsertfoTemplateSuccess = dispatchResponseMessage({
      response: foTemplateResp,
      type: 'save',
      entity: 'Feature Offering Template'
    });
    const foTemplateData = foTemplateResp.data?.[0].id;

    if (foTemplateData && upsertfoTemplateSuccess) {
      // uposert /feature-offering
      const foResponse = await postSetupObject({
        pathName: ApiPathNames.Setup.featureOffering,
        payload: {
          ...ftrOfferingByFtrGrpTemplateIdQuery.data,
          name: foTemplateData.name,
          groupTemplateId: foTemplateData.id,
          featureId: selectedFeatures.map((f) => f.productId)
        }
      });

      const upsertfoTemplateSuccess = dispatchResponseMessage({
        response: foResponse,
        type: 'save',
        entity: 'Feature Offering'
      });

      // upsert group-association record for FO-FX
      // create the FO-FX assc record only once
      if (upsertfoTemplateSuccess && isEmpty(foToFxGrpAssocQuery.data)) {
        await postSetupObject({
          pathName: ApiPathNames.Setup.groupAssociation,
          payload: [
            {
              parentId: currentFXTemplateData?.id,
              childId: foTemplateData.id,
              parentObject: 'FeatureX',
              childObject: 'FeatureOffering'
            }
          ]
        });
      }
    }
  };

  const handleSetSelectedRows = (gridApi: GridApi) => {
    const associatedFeatureIds: string[] = map(ftrOfferingByFtrGrpTemplateIdQuery.data?.features, (f) => f.id) || [];
    // console.log({ associatedFeatureIds, ftrOfferingByFtrGrpTemplateIdQuery });
    gridApi.forEachNode((node) => {
      const foundAssc = associatedFeatureIds.includes(node.data?.id);
      if (foundAssc) {
        node.setSelected(true);
      }
    });
  };

  const handleClose = () => {
    onRefetchData?.();
    onClose();
  };

  const handleUpdateProduct = async (product: IProduct) => {
    console.log({ product });

    await allFOTemplatesQuery.refetch();
    form.setFieldValue('name', product.id);
  };

  return (
    <Modal
      open
      width={1050}
      onCancel={handleClose}
      footer={null}
      title={generateModalTitle(['Feature Offering', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
    >
      {openProductForm && (
        <ProductModalForm
          mode={Mode.Create}
          open={openProductForm}
          product={null}
          onClose={() => setOpenProductForm(false)}
          onRefetch={allFOTemplatesQuery.refetch}
          onCallbacks={handleUpdateProduct}
        />
      )}
      <Form
        form={form}
        fields={getFeatureOfferingMetadata_Old({
          foTemplates: allFOTemplatesQuery.data,
          onAddParentProduct: () => setOpenProductForm(true)
        }).filter((f) => f.isEditable)}
        onFinish={handleSubmit}
        onCancel={onClose}
        submitText="Next"
        onValuesChange={() => setSomethingChanged(true)}
      >
        <DetailRendererItem vertical>
          <Text level={1}>FeatureX</Text>
          <Text ellipsis>{currentFXTemplateData?.name || '--'}</Text>
        </DetailRendererItem>

        {!isEmpty(features) && (
          <>
            <DetailRendererItem vertical className="mt-3">
              <Text level={1}>Features</Text>
            </DetailRendererItem>
            <Table
              loading={loadingPLIs || foToFxGrpAssocQuery.isFetching}
              table={{
                rowData: features,
                columnDefs: mapTableColumns({
                  fields: getFeatureMetadata().filter((f) => f.name != 'productFamily')
                }),
                rowSelection: 'multiple',
                rowMultiSelectWithClick: true,
                suppressRowClickSelection: true,
                onRowDataUpdated: (e) => handleSetSelectedRows(e.api),
                onGridReady: (params) => (gridApiRef.current = params.api),
                onSelectionChanged: (e) => setSelectedFeatures(e.api.getSelectedRows()),
                onFirstDataRendered: (e) => handleSetSelectedRows(e.api)
              }}
            />
          </>
        )}
      </Form>
    </Modal>
  );
};

export default FeatureOfferingModalOld;
