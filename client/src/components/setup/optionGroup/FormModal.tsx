import React, { useEffect, useState } from 'react';

import { Form as AntForm, Flex, theme } from 'antd';
import { each, filter, isEmpty, map, some, uniqBy } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { getOptionGroupMetadata } from '@/components/common/metadata/setup';
import { generateModalTitle } from '@/components/common/modal/helper';
import ModalForm from '@/components/common/modal/ModalForm';
import { getColumn } from '@/components/common/table/tableHelper';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { mapEntityIcon } from '@/helpers/common/icon';
import {
  useGetAllSetupObjectsQuery,
  useGetAllTagsQuery,
  useGetMetabenchObjByNameQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  usePostSetupObjectMutation
} from '@/redux/actions';
import { useGetAllKvTagsQuery } from '@/redux/actions/kvTagAPI';
import { IMetadata } from '@/types/common';
import { Mode } from '@/types/modal';
import { IGroupTemplate } from '@/types/setup/group';
import { IProduct } from '@/types/setup/product';
import { isKvTagsEmpty, mapToFormKvTags } from '@/utils/tag';

import ProductFilterSidebar from '../product/ProductFilterSidebar';

type Props = {
  editedData?: any;
  isUpserting?: boolean;
  mode?: Mode;
  open: boolean;
  onClose: () => any;
  onSubmitSuccess?: (template: IGroupTemplate) => any; // eslint-disable-line
};

const OptionGroupFormModal: React.FC<Props> = ({ ...props }) => {
  const { editedData, mode, open, onClose, onSubmitSuccess } = props;

  const { token }: any = theme.useToken();
  const [form] = AntForm.useForm<any>();
  const currentKVTags = AntForm.useWatch('kvTags', form);

  const [formItems, setFormItems] = useState<IMetadata[]>([]);
  const [allOptions, setAllOptions] = useState<IProduct[]>([]);
  const [filteredOptions, setFilteredOptions] = useState<IProduct[]>([]);
  const [associatedProds, setAssociatedProds] = useState<any>([]);
  const [showFilter, setShowFilter] = useState(false);

  const entityDefQuery = useGetMetabenchObjByNameQuery(
    { name: EntityNames.Setup.optionGroup, pathName: ApiPathNames.Metabench.entity_definition },
    { skip: mode === undefined }
  );
  const allProductsQuery = useGetAllSetupObjectsQuery({ pathName: ApiPathNames.Setup.products });
  const allTagsQuery = useGetAllTagsQuery({});
  const allKvTagsQuery = useGetAllKvTagsQuery({});
  const selectOptionsQuery = useGetSelectOptionsQuery({}, { skip: mode === undefined });
  const associatedOptionsQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.optionGroup_groupTemplate}/${editedData?.id}`
    },
    { skip: !editedData?.id }
  );
  const propertiesQuery = useGetSetupObjectQuery(
    {
      pathName: `${ApiPathNames.Setup.groupProperties_by_groupTemplate}/${editedData?.id}`
    },
    { skip: !editedData?.id }
  );
  const [upsertOGTemplate, { isLoading: upsertingOGTemplate }] = usePostSetupObjectMutation();
  const [upsertOGAndOptions, { isLoading: upsertingOGAndOptions }] = usePostSetupObjectMutation();

  useEffect(() => {
    if (associatedOptionsQuery) {
      const allOptions = [
        ...(associatedOptionsQuery.data?.defaultOptions || []),
        ...(associatedOptionsQuery.data?.options || [])
      ];
      setAssociatedProds(allOptions);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [associatedOptionsQuery]);

  useEffect(() => {
    if (allProductsQuery?.isSuccess) {
      setAllOptions(allProductsQuery?.data);
    }
  }, [allProductsQuery]);

  useEffect(() => {
    let options: IProduct[] = [];
    if (allProductsQuery?.isSuccess) {
      // non-Bundle
      // options = map(allProdsByPriceListQuery?.data, (each) => each?.product) || [];
      options = allProductsQuery.data;

      const uniqueOptions = uniqBy(options, 'id');
      const codeOptions: { name: string }[] = [];
      const familyOptions: { name: string }[] = [];

      uniqueOptions.forEach((option) => {
        if (!some(codeOptions, (_option) => _option.name == option.productCode))
          codeOptions.push({ name: option.productCode });
        if (!some(familyOptions, (_option) => _option.name == option.productFamily))
          familyOptions.push({ name: option.productFamily });
      });

      setAllOptions(uniqueOptions);
      setFilteredOptions(uniqueOptions);
    }
  }, [allProductsQuery]);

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

      const metadata = getOptionGroupMetadata({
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
    // const bundleRecords: any[] = differenceBy(
    //   associatedProds,
    //   map(allBundleTemplatesQuery?.data, (e) => {
    //     return { ...e, id: e?.pId };
    //   }),
    //   'id'
    // );
    // if (!isEmpty(bundleRecords)) {
    //   let hasSameOG = false;
    //   let hasSameErrorDesc = null;
    //   forEach(bundleRecords, (prod) => {
    //     // filter matching bundle template records
    //     const foundOptionGrps = filter(allBundleAssociationsQuery?.data, (each) => each?.parentId === prod?.id);
    //     const sameOGMatch = filter(foundOptionGrps, (eachOG) => eachOG?.parentId === editedData?.id);
    //     if (!isEmpty(sameOGMatch)) {
    //       hasSameOG = true;
    //       hasSameErrorDesc = `Bundle ${prod?.name} already has association to ${editedData?.name}.
    //         Please disassociate Bundle ${prod?.name}`;
    //       return;
    //     }
    //   });
    //   if (hasSameOG) {
    //     dispatchResponseMessage({
    //       response: '',
    //       entity: EntityNames.Setup.optionGroup,
    //       messageType: 'error',
    //       name: '',
    //       errorMessage: <>{hasSameErrorDesc}</>
    //     });
    //     return;
    //   }
    // }

    // upsert template
    const templateResponse: any = await upsertOGTemplate({
      pathName: ApiPathNames.Setup.groupTemplate,
      payload: [{ ...editedData, id: editedData?.id, type: 'OptionGroup', name: values.name }]
    });
    const isSuccess = dispatchResponseMessage({
      response: templateResponse,
      entity: 'Option Group',
      name: values.name
    });
    if (isSuccess && !isEmpty(templateResponse?.data)) {
      // handle properties
      const minOptions = values.minOptions || null;
      const maxOptions = values.maxOptions || null;
      const minTotalQuantity = values.minTotalQuantity || null;
      const maxTotalQuantity = values.maxTotalQuantity || null;
      const propertiesResponse = await upsertOGTemplate({
        pathName: ApiPathNames.Setup.groupProperties,
        payload: {
          id: propertiesQuery?.data?.[0]?.id,
          groupTemplateId: templateResponse?.data?.[0]?.id,
          minOptions,
          maxOptions,
          minTotalQuantity,
          maxTotalQuantity
        }
      });
      const isPropsSuccess = dispatchResponseMessage({
        response: propertiesResponse,
        entity: 'Option Group - Properties',
        name: values.name
      });
      if (isPropsSuccess) propertiesQuery.refetch();

      if (!isEmpty(associatedProds)) {
        // options association -- create a optionGroup record for each option
        const optiondIds = map(associatedProds, (option) => option?.id);
        const associationResponse: any = await upsertOGAndOptions({
          pathName: ApiPathNames.Setup.optionGroup,
          payload: {
            groupTemplateId: templateResponse?.data?.[0]?.id,
            optionId: optiondIds,
            defaultOptionId: []
          }
        });
        const isOptionsSuccess = dispatchResponseMessage({
          response: associationResponse,
          entity: 'Group-Options association',
          name: values.name
        });
        if (isOptionsSuccess) associatedOptionsQuery.refetch();
      }
    }
    onSubmitSuccess?.(templateResponse?.data?.[0]);
    handleClose();
  };

  const handleClose = () => {
    form.resetFields();
    setAssociatedProds([]);
    onClose();
  };

  const cellRenderer = (params: any) => {
    const { type, name } = params.data;
    // eslint-disable-next-line no-unused-vars
    const IconComponent = mapEntityIcon({
      entity: type,
      token
    });
    return (
      <Flex gap={8}>
        {/* {IconComponent} */}
        {name}
      </Flex>
    );
  };

  return (
    <ModalForm
      title={generateModalTitle(['Option Group', mode === Mode.Create ? 'Create' : `Edit ${editedData?.name}`])}
      form={form}
      open={open}
      mode={mode}
      fields={formItems}
      formTitle="Details"
      onCancel={handleClose}
      onSubmit={handleSubmit}
      submitting={upsertingOGTemplate || upsertingOGAndOptions}
    >
      <Title className="mb-2">Associated Products</Title>
      <Flex gap={8} className="h-[400px] mb-3">
        <ProductFilterSidebar
          show={showFilter}
          onHide={() => setShowFilter(false)}
          allProducts={allOptions}
          setFilteredProducts={setFilteredOptions}
        />
        <div className="flex-1 h-full">
          <CommonDragDropGrids
            entityName="product"
            dragDropData={filteredOptions}
            selectedRows={associatedProds}
            setSelectedRows={setAssociatedProds}
            uniqueFieldName="id"
            onClickFilter={() => setShowFilter(true)}
            sourceGridColumns={[getColumn('name', 'Available Options', 150, cellRenderer)]}
            dropGridColumns={[getColumn('name', 'Associated Options', 150, cellRenderer)]}
          />
        </div>
      </Flex>
    </ModalForm>
  );
};

export default OptionGroupFormModal;
