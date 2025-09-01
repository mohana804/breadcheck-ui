import React, { useEffect, useRef, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Form as AntForm } from 'antd';
import { each, filter, isEmpty, map } from 'lodash';

import { getFeatureMetadata } from '@/components/common/metadata/setup';
import { getFeatureOfferingMetadata } from '@/components/common/metadata/setup/featureOffering';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IPriceListItem } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';
import { isKvTagsEmpty, mapToFormKvTags } from '@/utils/tag';

type Props = {
  editedData?: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmitSuccess?: (template: IGroupTemplate) => any; // eslint-disable-line
};

const FeatureOfferingForm: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmitSuccess } = props;
  const gridRef = useRef<GridApi | null>(null);

  const [form] = AntForm.useForm<any>();
  const currentKVTags = AntForm.useWatch('kvTags', form);

  const [searchText, setSearchText] = useState('');
  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [allFtrs, setAllFtrs] = useState<IPriceListItem[]>([]);
  const [associatedFtrs, setAssociatedFtrs] = useState<any>([]);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.featureOffering, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: mode === undefined }
  );
  const [filterPLIsByProdType, { isLoading: loadingPLIs }] = usePostSetupObjectMutation();
  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const associatedFtrsQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.featureGroup_groupTemplate}/${editedData?.id}`
    },
    { skip: !editedData?.id }
  );
  const propertiesQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupProperties_by_groupTemplate}/${editedData?.id}`
    },
    { skip: !editedData?.id }
  );
  const [upsertFOTemplate, { isLoading: upsertingFOTemplate }] = usePostSetupObjectMutation();
  const [upsertFOAndFtrs, { isLoading: upsertingFOAndFtrs }] = usePostSetupObjectMutation();

  useEffect(() => {
    (async () => {
      const response: any = await filterPLIsByProdType({
        pathName: ApiPathNames.Setup.priceListItem_filter_by_product_types + `?page=0&size=999`,
        payload: ['feature']
      });
      if (response.data) {
        const mapped = map(response.data?.content, (e) => {
          return { ...e, type: e.productType };
        });
        setAllFtrs(mapped);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  useEffect(() => {
    if (associatedFtrsQuery) {
      const allFtrs = [
        ...(associatedFtrsQuery.data?.defaultFeatures || []),
        ...(associatedFtrsQuery.data?.features || [])
      ];
      setAssociatedFtrs(allFtrs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [associatedFtrsQuery]);

  useEffect(() => {
    form.setFieldValue('kvTags', [{ customKey: [], customValues: [] }]);
    // console.log({ propertiesQuery });

    if (editedData) {
      const tags = map(editedData?.tags, (e) => e?.name);
      const kvTags = !isKvTagsEmpty(form.getFieldValue('kvTags'))
        ? form.getFieldValue('kvTags')
        : mapToFormKvTags(editedData?.kvTags);
      form.setFieldsValue({
        ...propertiesQuery?.data?.[0],
        ...editedData,
        isActive: editedData?.isActive !== undefined ? editedData?.isActive : true,
        tags,
        kvTags
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editedData, mode, propertiesQuery]);

  useEffect(() => {
    if (entityDefQuery?.isSuccess) {
      let editFields = [];
      const kvKeyOptions = allKvTagsQuery.data?.content;
      const kvValuesOptions: any = {};
      each(kvKeyOptions, (option) => {
        kvValuesOptions[option.id] = option.values.map((value: string) => ({ id: value, name: value }));
      });

      // if (currentKVTags?.customValues !== undefined) {
      //   const filteredCustomValues = currentKVTags?.customValues?.filter((value: any) =>
      //     kvValuesOptions?.some((option) => option.id === value)
      //   );
      //   form.setFieldValue('kvTags', { ...currentKVTags, customValues: filteredCustomValues });
      // }

      const metadata = getFeatureOfferingMetadata({
        entityDef: entityDefQuery?.data,
        tagOptions: allTagsQuery.data,
        kvKeyOptions,
        kvValuesOptions
      });
      editFields = filter(metadata, (e: IMetadata) => e?.isEditable);
      setFormItems(editFields);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityDefQuery, selectOptionsQuery, allKvTagsQuery, currentKVTags]);

  const handleSubmit = async (values: any) => {
    // upsert template
    const templateResponse: any = await upsertFOTemplate({
      pathName: ApiPathNames.Setup.groupTemplate,
      payload: [{ ...editedData, id: editedData?.id, type: 'FeatureOffering', name: values.name }]
    });
    const isSuccess = dispatchResponseMessage({
      response: templateResponse,
      entity: 'Feature Offering',
      name: values.name
    });
    if (isSuccess && !isEmpty(templateResponse?.data)) {
      if (!isEmpty(associatedFtrs)) {
        // options association -- create a optionGroup record for each option
        const ftrIds = map(associatedFtrs, (ftr) => ftr?.productId);
        const associationResponse: any = await upsertFOAndFtrs({
          pathName: ApiPathNames.Setup.featureOffering,
          payload: {
            groupTemplateId: templateResponse?.data?.[0]?.id,
            featureId: ftrIds,
            defaultFeatureId: []
          }
        });
        const isFtrsSuccess = dispatchResponseMessage({
          response: associationResponse,
          entity: 'Offering-Feature association',
          name: values.name
        });
        if (isFtrsSuccess) associatedFtrsQuery.refetch();
      }
    }
    onSubmitSuccess?.(templateResponse?.data?.[0]);
    handleClose();
  };

  const handleClose = () => {
    form.resetFields();
    setAssociatedFtrs([]);
    onClose();
  };

  return (
    <ModalForm
      title={generateModalTitle(['Feature Offering', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      formTitle="Details"
      onCancel={handleClose}
      onSubmit={handleSubmit}
      submitting={upsertingFOTemplate || upsertingFOAndFtrs}
    >
      <Title className="mb-2">Associated Products</Title>
      <div className="pb-3 mt-2" style={{ height: 'calc(100vh - 260px - 36px)' }}>
        <Table
          loading={loadingPLIs}
          table={{
            rowData: allFtrs,
            columnDefs: mapTableColumns({
              fields: getFeatureMetadata(selectOptionsQuery.data).filter((f) => f.name != 'productFamily')
            }),
            rowSelection: 'multiple',
            rowMultiSelectWithClick: true,
            suppressRowClickSelection: true,
            onGridReady: (params) => (gridRef.current = params.api),
            onSelectionChanged: (e) => setAssociatedFtrs(e.api.getSelectedRows()),
            onFirstDataRendered: (e) => {
              const associatedFeatureIds: string[] = associatedFtrsQuery.data?.[0]?.features || [];
              e.api.forEachNode((node) => {
                const foundAssc = associatedFeatureIds.includes(node.data.productId);
                if (foundAssc) {
                  node.setSelected(true);
                }
              });
            }
          }}
          tableActionsProps={{
            objectName: 'feature',
            hiddenDropdown: true,
            onSearchValueChange: setSearchText
          }}
        />
      </div>
    </ModalForm>
  );
};

export default FeatureOfferingForm;
