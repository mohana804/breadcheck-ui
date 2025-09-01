import React, { useEffect, useMemo, useRef, useState } from 'react';

import { LinkOutlined } from '@ant-design/icons';
import { Button, DatePicker, Flex, Form, FormInstance, Modal, Select, Tag } from 'antd';
import dayjs from 'dayjs';
import { each, find, map, startCase } from 'lodash';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { IMDLocation, IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';
import { GraphNodeData } from '@/types/graph';

import { getLocationName, getTimeLocationAssocFromTableForm, getTimeLocationAssocFromTree } from './helper';
import LinkLocationModal from './LinkLocationModal';
import { getDimensionTableMetadata } from './metadata';

type Props = {
  form: FormInstance;
  locations: IMDLocation[];
  graphFormValues: any;
  graphTreeData: GraphNodeData;
  // eslint-disable-next-line no-unused-vars
  onTableEdit: (newAssocs: IMDTimeLocationAssociation[]) => any;
};

const DimensionsTable: React.FC<Props> = ({ form, locations, graphTreeData, graphFormValues, onTableEdit }) => {
  const formValuesRef = useRef<any>();

  const [linkedId, setLinkedId] = useState<string>();
  const [selectedLocations, setSelectedLocations] = useState<IMDLocation[]>([]);
  const [allTimeLocationAssoc, setAllTimeLocationAssoc] = useState<IMDTimeLocationAssociation[]>([]);

  useEffect(() => {
    const tlAssocs = graphTreeData ? getTimeLocationAssocFromTree(graphTreeData, graphFormValues) : [];
    // console.log({ tlAssocs });
    setAllTimeLocationAssoc(
      tlAssocs.map((tl, idx) => ({ ...tl, tempId: tl.id ? undefined : `new-time-location-${idx}` }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (linkedId) {
      const found = find(form.getFieldsValue(), (val, id) => id === linkedId);
      // console.log({ found });
      setSelectedLocations(found.locations || []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedId]);

  useEffect(() => {
    const newAssocs = getTimeLocationAssocFromTableForm(allTimeLocationAssoc, formValuesRef.current);
    onTableEdit(newAssocs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allTimeLocationAssoc]);

  const dimensionTableMapCellRenderer = (row: string, value: any, onClickAddLocation: () => any) => {
    const mapTagColor: Record<string, string> = {
      manual: 'purple',
      standard: 'orange',
      hierarchy: 'green',
      discrete: 'cyan'
    };
    if (['startDate', 'endDate'].includes(row)) {
      return <DatePicker style={{ width: '100%', background: 'white', border: 'none' }} />;
    } else if (row == 'timePeriodType') {
      return (
        <Select
          className="w-full bg-white rounded-lg [&_.ant-select-selector]:border-none"
          options={[{ value: 'manual' }, { value: 'standard' }]}
          labelRender={(props) => <Tag color={mapTagColor[props.value]}>{startCase(props.value as string)}</Tag>}
        />
      );
    } else if (row == 'locations') {
      return (
        <Flex className="size-full items-center justify-between">
          {value} <Button type="text" icon={<LinkOutlined />} onClick={onClickAddLocation} />
        </Flex>
      );
    }
    return value;
  };

  const transposedData = useMemo(() => {
    const mapTagColor: Record<string, string> = {
      manual: 'purple',
      standard: 'orange',
      hierarchy: 'cyan',
      discrete: 'magenta'
    };
    const rowsObject: Record<string, Record<string, any>> = {};
    let newIdx = 0;
    const formValues: any = {};
    each(allTimeLocationAssoc, (tl) => {
      const tlId = tl.id || tl.tempId || `new-time-location-${newIdx++}`;
      const { timePeriodDimension, locationDimensions } = tl.timeandlocation;
      const valueMap: Record<string, any> = {
        startDate: dayjs(timePeriodDimension.startDate),
        endDate: dayjs(timePeriodDimension.endDate),
        timePeriodType: timePeriodDimension.type
      };

      formValues[tlId] = { id: tlId, ...valueMap, locations: locationDimensions };

      ['startDate', 'endDate', 'timePeriodType'].forEach((f) => {
        rowsObject[f] = { ...rowsObject[f], [tlId]: valueMap[f] };
      });

      rowsObject['locations'] = { ...rowsObject['locations'], [tlId]: locationDimensions.length };
      locationDimensions.forEach((location, index) => {
        const fieldName = `locations_location-${index}`;
        rowsObject[fieldName] = {
          ...rowsObject[fieldName],
          [tlId]: location
        };
      });
    });
    form.setFieldsValue(formValues);
    formValuesRef.current = formValues;

    const _rows = map(rowsObject, (row, field) => {
      const splitField = field.split('_');
      const isLocationRow = field.includes('locations_');

      return {
        ...row,
        id: splitField[splitField.length - 1],
        tree: splitField,
        fieldName: isLocationRow ? '' : startCase(field),
        cellRenderer: (params: any) => {
          // console.log({ params });
          if (isLocationRow)
            return params.value ? (
              <Tag color={mapTagColor[params.value.type]}>
                {startCase(params.value.type)} - {getLocationName(params.value)}
              </Tag>
            ) : (
              '--'
            );
          else
            return (
              <Form.Item name={[params.colDef.field, field]}>
                {dimensionTableMapCellRenderer(field, params.value, () => setLinkedId(params.colDef.field))}
              </Form.Item>
            );
        }
      };
    });

    // console.log({ rowsObject, _rows, formValues });

    return _rows;
  }, [form, allTimeLocationAssoc]);

  const handleSelectLocation = (location: IMDLocation) => {
    const isExisted = selectedLocations.some((l) => getLocationName(l) === getLocationName(location));
    if (isExisted) {
      setSelectedLocations((prev) =>
        prev.filter((_location) => getLocationName(_location) !== getLocationName(location))
      );
    } else {
      const copy = [...selectedLocations];
      copy.push({ ...location });
      setSelectedLocations(copy);
    }
  };

  const handleCloseLinkModal = () => setLinkedId(undefined);

  const handleLinkLocations = () => {
    if (linkedId) {
      form.setFieldsValue({ [linkedId]: { ...form.getFieldValue(linkedId), locations: selectedLocations } });
      const newAssocs = getTimeLocationAssocFromTableForm(allTimeLocationAssoc, form.getFieldsValue());
      // console.log(newAssocs);
      onTableEdit(newAssocs);
      setAllTimeLocationAssoc(newAssocs);
      handleCloseLinkModal();
    }
  };

  const handleValuesChange = (_: any, values: any) => {
    const newAssocs = getTimeLocationAssocFromTableForm(allTimeLocationAssoc, values);
    onTableEdit(newAssocs);
  };

  return (
    <Form layout="vertical" form={form} style={{ height: '100%' }} onValuesChange={handleValuesChange}>
      <Table
        loading={!graphTreeData}
        table={{
          columnDefs: mapTableColumns({
            fields: getDimensionTableMetadata({
              locations,
              timeLocationAssocs: allTimeLocationAssoc
            })
          }),
          rowData: transposedData,
          treeData: true,
          getDataPath: (data: any) => data.tree,
          autoGroupColumnDef: {
            field: 'fieldName',
            pinned: 'left',
            minWidth: 150,
            headerName: 'Time Period'
          },
          groupDefaultExpanded: -1,
          defaultColDef: {
            headerClass: 'border-right',
            cellStyle: { borderRight: '1px solid #ccc' }
          }
        }}
      />
      {linkedId && (
        <Modal open={!!linkedId} closable={false} footer={null}>
          <LinkLocationModal
            onClose={handleCloseLinkModal}
            locations={locations}
            onLinkLocations={handleLinkLocations}
            onSelectLocation={handleSelectLocation}
            selectedLocations={selectedLocations}
          />
        </Modal>
      )}
    </Form>
  );
};

export default DimensionsTable;
