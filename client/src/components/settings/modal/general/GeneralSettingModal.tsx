import React, { useEffect, useState } from 'react';

import { GridApi } from 'ag-grid-community';
import { Form, Steps } from 'antd';
import { concat, find, map, orderBy, startCase } from 'lodash';

import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
import Loading from '@/components/common/loading/Loading';
import {
  getGeneralSettingMetadata,
  getGeneralSettingQuoteBagFlagMetadata,
  getGeneralSettingQuoteOthersFlagMetadata
} from '@/components/common/metadata/settings/generalSettings';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import Table from '@/components/custom/Table';
import { Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetMetabenchObjByNameQuery, usePostMetabenchApiMutation } from '@/redux/actions';
import { IFieldDefinition, IObjectSettings } from '@/types/metabench/metabench';

type IFieldDefinitionWithVisible = IFieldDefinition & {
  visibleInList: boolean;
  visibleInDetail: boolean;
  editable: boolean;
};

type Props = {
  entity?: string | undefined;
  objectSettings: IObjectSettings | undefined;
  onCancel: () => void;
  onReload: () => void;
};
const GeneralSettingModal: React.FC<Props> = ({ entity, objectSettings, onCancel, onReload }) => {
  const gridApiRef = React.useRef<GridApi | null>(null);
  const rowDataRef = React.useRef<IFieldDefinitionWithVisible[]>([]);
  const user = useAppSelector((state) => state.auth.loggedInUser);
  const [quoteFlagForm] = Form.useForm();

  const [rowData, setRowData] = useState<IFieldDefinitionWithVisible[]>([]);
  const [searchText, setSearchText] = useState('');
  const [currentStep, setCurrentStep] = useState(0);

  const entityDefName = entity === 'quote-bag' ? 'LineItem' : entity;
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: entityDefName,
    pathName: ApiPathNames.Metabench.entity_definition
  });

  const [postMetabenchObject, { isLoading: postingMetabench }] = usePostMetabenchApiMutation();

  // Set form values for quote-bag entity
  useEffect(() => {
    if (entity === 'quote-bag' && objectSettings?.customFields) {
      quoteFlagForm.setFieldsValue(objectSettings.customFields);
    }
  }, [entity, objectSettings, quoteFlagForm]);

  useEffect(() => {
    if (entityDefQuery.data) {
      let _rowData = map(entityDefQuery.data.fieldDefinitions, (item) => {
        const objectSettingsItem = concat(
          objectSettings?.listFields,
          objectSettings?.detailFields,
          objectSettings?.createFields
        ).find((f) => f?.name === item.name);

        return {
          ...item,
          ...objectSettingsItem,
          visibleInList: objectSettings?.listFields.some((f) => f.name === item.name),
          visibleInDetail: objectSettings?.detailFields.some((f) => f.name === item.name),
          editable: objectSettings?.createFields.some((f) => f.name === item.name)
        };
      });

      if (entity === 'quote-bag') {
        _rowData.unshift({
          name: 'priceUOM',
          label: 'UOM',
          type: 'string',
          visibleInList: true,
          visibleInDetail: true
        });
        _rowData.unshift({
          name: 'adjustments',
          label: 'Adjustments',
          type: 'string',
          visibleInList: true,
          visibleInDetail: true
        });
        _rowData = _rowData.map((item, index) => ({
          ...item,
          sequenceNumber: index
        }));
      }
      if (entity === 'product') {
        _rowData.unshift({
          name: 'productTypes',
          label: 'Types',
          type: 'picklist',
          visibleInList: true,
          visibleInDetail: true
        });
        _rowData = _rowData.map((item, index) => ({
          ...item,
          sequenceNumber: index
        }));
      }
      if (entity === 'quote') {
        _rowData.unshift({
          name: 'recordTypeIds',
          label: 'Record Type Name',
          type: 'picklist',
          visibleInList: true,
          visibleInDetail: true
        });
        _rowData = _rowData.map((item, index) => ({
          ...item,
          sequenceNumber: index
        }));
      }
      if (entity === 'priceListItem') {
        _rowData.unshift({
          name: 'accountId',
          label: 'Account',
          type: 'picklist',
          visibleInList: true,
          visibleInDetail: true
        });
        _rowData.unshift({
          name: 'priceBookId',
          label: 'Price Book',
          type: 'picklist',
          visibleInList: true,
          visibleInDetail: true
        });
        _rowData.unshift({
          name: 'costProfileId',
          label: 'Cost Profile',
          type: 'picklist',
          visibleInList: false,
          visibleInDetail: false
        });
        _rowData.unshift({
          name: 'costProfileName',
          label: 'Cost Profile',
          type: 'input',
          visibleInList: false,
          visibleInDetail: true
        });
        _rowData = _rowData.map((item, index) => ({
          ...item,
          sequenceNumber: index
        }));
      }
      // console.log({ _rowData });

      _rowData = [
        ...orderBy(
          _rowData.filter((item) => item.visibleInList || item.visibleInDetail || item.editable),
          'sequenceNumber',
          'asc'
        ),
        ...orderBy(
          _rowData.filter((item) => !item.visibleInList && !item.visibleInDetail && !item.editable),
          'sequenceNumber',
          'asc'
        )
      ];
      rowDataRef.current = _rowData;
      setRowData(_rowData);
    }
  }, [entity, entityDefQuery, objectSettings]);

  useEffect(() => {
    if (entity === 'quote-catalog') {
      let _rowData: any[] = [
        {
          name: 'allowAccountCatalog',
          label: 'Allow Account Catalog',
          type: 'boolean',
          visibleInList: true
        }
      ];
      setRowData(_rowData);
    }
  }, [entity, objectSettings]);

  useEffect(() => {
    if (gridApiRef.current) {
      gridApiRef.current.setQuickFilter(searchText);
    }
  }, [searchText]);

  useEffect(() => {
    if (gridApiRef.current && rowDataRef.current) {
      const currentRowData: IFieldDefinitionWithVisible[] = [];
      gridApiRef.current.forEachNode((node) => {
        currentRowData.push(node.data as IFieldDefinitionWithVisible);
      });

      if (currentStep === 0) {
        rowDataRef.current = map(
          rowDataRef.current,
          (row) => find(currentRowData, (_row) => _row.name === row.name) ?? row
        );
        gridApiRef.current.setRowData(rowDataRef.current);
      } else {
        rowDataRef.current = currentRowData;
        gridApiRef.current.setRowData(
          orderBy(
            currentRowData.filter((item) => item.visibleInList || item.visibleInDetail || item.editable),
            'sequenceNumber',
            'asc'
          )
        );
      }
    }
  }, [currentStep]);

  const handleSave = async () => {
    if (currentStep === 0) {
      setCurrentStep(1);
    } else {
      let payload: any = {
        ...objectSettings,
        entityAPIName: entity,
        roleId: user.roles[0],
        type: ''
      };
      if (entity === 'quote-others') {
        const flags = quoteFlagForm.getFieldsValue();
        payload.customFields = flags;
      }
      if (gridApiRef.current) {
        gridApiRef.current.stopEditing();

        const listFields: IFieldDefinition[] = [];
        const detailFields: IFieldDefinition[] = [];
        const createFields: IFieldDefinition[] = [];

        let listSequence = 0;
        let detailSequence = 0;
        let createSequence = 0;

        gridApiRef.current.forEachNode((node) => {
          const data = node.data as IFieldDefinitionWithVisible;
          if (data.visibleInList) {
            listFields.push({ ...data, sequenceNumber: listSequence });
            listSequence++;
          }
          if (data.visibleInDetail) {
            detailFields.push({ ...data, sequenceNumber: detailSequence });
            detailSequence++;
          }
          if (data.editable) {
            createFields.push({ ...data, sequenceNumber: createSequence });
            createSequence++;
          }
        });

        payload = {
          ...payload,
          listFields,
          createFields,
          detailFields
        };
        if (entity === 'quote-bag') {
          const quoteBagFlags = quoteFlagForm.getFieldsValue();
          payload.customFields = quoteBagFlags;
        }
      }
      // console.log(payload);
      const response = await postMetabenchObject({
        pathName: ApiPathNames.Idm.object_settings,
        payload
      });
      dispatchResponseMessage({ response, entity: `${startCase(entity)} Setting`, type: 'save' });
      onCancel();
      onReload();
    }
  };

  return (
    <Modal
      open
      width={1100}
      onOk={handleSave}
      title={generateModalTitle(['General', startCase(entity) + ' Settings'])}
      okText={currentStep === 0 ? 'Next' : 'Save'}
      onCancel={onCancel}
    >
      {postingMetabench && <Loading />}
      <Steps
        className="pb-4 px-[20%]"
        current={currentStep}
        items={[{ title: 'Selection' }, { title: 'Sequence' }]}
        onChange={setCurrentStep}
      />

      {entity === 'quote-bag' && (
        <div className="mb-3">
          <Title className="mb-3">Flags</Title>
          <Form form={quoteFlagForm} layout="vertical">
            <FormItemsRenderer fields={getGeneralSettingQuoteBagFlagMetadata()} />
          </Form>
        </div>
      )}

      {entity === 'quote-others' && (
        <div className="mb-3">
          <Title className="mb-3">Flags</Title>
          <Form form={quoteFlagForm} layout="vertical">
            <FormItemsRenderer fields={getGeneralSettingQuoteOthersFlagMetadata()} />
          </Form>
        </div>
      )}
      {entity !== 'quote-others' && (
        <div style={{ height: `calc(100vh - 200px - ${entity === 'quote-bag' ? '190px' : '0px'} - 44px)` }}>
          <Table
            table={{
              rowData,
              columnDefs: getGeneralSettingMetadata({ editMode: true, entity: entity || '' }),
              rowDragManaged: currentStep === 1,
              onGridReady: (e) => (gridApiRef.current = e.api)
            }}
            tableActionsProps={{
              hiddenDropdown: true,
              leftActions: <Title>Columns</Title>,
              onSearchValueChange: setSearchText
            }}
          />
        </div>
      )}
    </Modal>
  );
};

export default GeneralSettingModal;