import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';

import { IDetailCellRendererParams } from 'ag-grid-community';
import { each } from 'lodash';

import { mapTableColumns } from '@/components/common/table/tableHelper';
import Table from '@/components/custom/Table';
import { IPriceListItem, IProduct } from '@/types/setup';
import { IGroupTemplate } from '@/types/setup/group';

import { getConfigOptionColumns, getOptionGroupColumns } from '../../helper';
import AttributesConfigModal from '../../modal/AttributesConfigModal';

type OptionGroupFormat = {
  template: IGroupTemplate;
  options: { product: IProduct; priceListItem: IPriceListItem }[];
  properties: any;
};

export type ConfigBundleTableViewRef = {
  getSelectedOptions: () => Record<
    string,
    { product: IProduct; priceListItem: IPriceListItem; id: string; attributeGroupMaps?: any[] }[]
  >;
};

type Props = {
  optionGroups: OptionGroupFormat[];
  attributeGroupAssociations: any[];
};

const ConfigBundleTableView = forwardRef<ConfigBundleTableViewRef, Props>(
  ({ optionGroups, attributeGroupAssociations }, ref) => {
    const selectedOptionsRef = useRef<
      Record<string, { product: IProduct; priceListItem: IPriceListItem; id: string }[]>
    >({});
    const [optionAttributeConfig, setOptionAttributeConfig] = useState<Record<string, any[]>>({});

    const [configedOption, setConfigedOption] = useState<{ product: IProduct; priceListItem: IPriceListItem }>();

    const handleSaveOptionAttribute = (attributeGroupMaps: any[]) => {
      if (configedOption) {
        setOptionAttributeConfig((prev) => {
          return { ...prev, [configedOption.product.id]: attributeGroupMaps };
        });
      }
      handleCloseConfigOption();
    };

    const handleCloseConfigOption = () => {
      setConfigedOption(undefined);
    };

    const handleSelectOption = (
      ogTemplateId: string,
      options: { product: IProduct; priceListItem: IPriceListItem; id: string }[]
    ) => {
      console.log(selectedOptionsRef.current);
      selectedOptionsRef.current[ogTemplateId] = options;
    };

    const optionTableRenderer: React.FC<{ optionGroup: OptionGroupFormat }> = ({ optionGroup }) => {
      return (
        <div className="px-3 h-full">
          <Table
            table={{
              rowData: optionGroup.options.map((op) => ({ id: `${optionGroup.template.id}_${op.product.id}`, ...op })),
              columnDefs: mapTableColumns({ fields: getConfigOptionColumns(), onConfigure: setConfigedOption }),
              rowSelection: 'multiple',
              onSelectionChanged(event) {
                handleSelectOption(optionGroup.template.id, event.api.getSelectedRows());
              },
              suppressRowClickSelection: true
            }}
          />
        </div>
      );
    };

    const getSelectedOptions = () => {
      const data: Record<
        string,
        { product: IProduct; priceListItem: IPriceListItem; id: string; attributeGroupMaps: any[] }[]
      > = {};

      each(selectedOptionsRef.current, (options, ogTemplateId) => {
        data[ogTemplateId] = options.map((op) => ({
          ...op,
          attributeGroupMaps: optionAttributeConfig[op.product.id]
        }));
      });

      return data;
    };
    useImperativeHandle(ref, () => ({
      getSelectedOptions
    }));

    return (
      <>
        {configedOption && (
          <AttributesConfigModal
            configedProduct={configedOption}
            attributeGroups={attributeGroupAssociations}
            attributeGroupMaps={optionAttributeConfig[configedOption.product.id]}
            onSave={handleSaveOptionAttribute}
            onCloseModal={handleCloseConfigOption}
          />
        )}
        <Table
          table={{
            rowData: optionGroups.map((og) => ({ id: og.template.id, name: og.template.name, ...og })),
            columnDefs: getOptionGroupColumns(),
            masterDetail: true,
            detailRowHeight: 180,
            groupDefaultExpanded: 1,
            suppressRowHoverHighlight: true,
            detailCellRenderer: optionTableRenderer,
            detailCellRendererParams: (params: IDetailCellRendererParams) => ({ optionGroup: params.data })
          }}
        />
      </>
    );
  }
);

ConfigBundleTableView.displayName = 'ConfigBundleTableView';
export default ConfigBundleTableView;
