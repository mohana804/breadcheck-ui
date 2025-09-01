'use client';
import React, { useEffect, useState, memo } from 'react';

import { Form, FormInstance } from 'antd';
import { each, filter, find, flatMap, keys, map } from 'lodash';

import Graph from '@/components/common/graph/Graph';
import useCatalog from '@/hooks/useCatalog';
import { GraphNodeData, GraphSelectNode } from '@/types/graph';
import { IOptionGroup } from '@/types/setup/optionGroup';

import { getConfigOptionGraphData, updateQuantityFromGraphForm } from '../helper';

type Props = {
  form: FormInstance;
  bundleData: any;
  optionGroups: IOptionGroup[];
  selectedOptions: { [key: string]: any[] } | undefined;
  setOptionGroups: React.Dispatch<React.SetStateAction<IOptionGroup[]>>;
  setSelectedOptions: React.Dispatch<React.SetStateAction<{ [key: string]: any[] } | undefined>>;
  onClickAddAttribute: (data: any) => any; //eslint-disable-line no-unused-vars
};

const ConfigOptionGraph: React.FC<Props> = ({
  form,
  bundleData,
  optionGroups,
  selectedOptions,
  setOptionGroups,
  setSelectedOptions,
  onClickAddAttribute
}) => {
  const { configedLineItem, configedProduct } = useCatalog();
  const [loading, setLoading] = useState(true);
  const [treeData, setTreeData] = useState<GraphNodeData>();

  useEffect(() => {
    if ((configedLineItem || configedProduct) && bundleData) {
      setTreeData({
        name: configedLineItem?.productName || configedProduct?.priceListItem?.name || '',
        attributes: {
          level: 1,
          entity: configedLineItem?.productType || configedProduct?.priceListItem?.productType || 'bundle'
        },
        children: map(bundleData.optionGroups, (OG) =>
          getConfigOptionGraphData(OG, selectedOptions?.[OG.id] || [], handleSelectNode, onClickAddAttribute)
        )
      });
      setLoading(false);
    }

    // eslint-disable-next-line
  }, [bundleData, configedLineItem, configedProduct, selectedOptions?.length]);

  const handleSelectNode: GraphSelectNode = (checked, nodeData) => {
    const { rootOGId, ...optionData } = nodeData.data;
    const findOption = find(form.getFieldsValue(), (val, optionId) => optionId === optionData.id);

    if (checked) {
      setSelectedOptions((prev) => ({
        ...prev,
        [rootOGId]: [...(prev?.[rootOGId] || []), { ...optionData, quantity: findOption.quantity }]
      }));
    } else {
      setSelectedOptions((prev) => ({
        ...prev,
        [rootOGId]: filter(prev?.[rootOGId], (option, optionId) => optionId !== optionData.id)
      }));
    }
  };

  const handleValuesChange = (changedData: any) => {
    const changedId = keys(changedData)[0];

    setOptionGroups(updateQuantityFromGraphForm(optionGroups, changedId, changedData[changedId].quantity));

    const findChangedSelectedRow = find(flatMap(selectedOptions), (row) => row?.id === changedId);
    console.log({ findChangedSelectedRow });
    if (findChangedSelectedRow) {
      setSelectedOptions((prev) => {
        const updatedSelectedOps: any = {};
        each(prev, (selectedOps, OGId) => {
          updatedSelectedOps[OGId] = map(selectedOps, (op) => {
            if (op.id === findChangedSelectedRow.id)
              return { ...findChangedSelectedRow, quantity: changedData[changedId].quantity };
            else return { ...op };
          });
        });
        console.log({ prev, updatedSelectedOps });

        return updatedSelectedOps;
      });
    }
  };

  const handleSave = (vals: any) => {
    console.log(vals);
  };

  return (
    <Form className="size-full" form={form} layout="vertical" onFinish={handleSave} onValuesChange={handleValuesChange}>
      <Graph
        loading={loading}
        treeData={treeData}
        nodeSize={{
          x: 400,
          y: 300
        }}
        separation={{ siblings: 1.8, nonSiblings: 1.8 }}
      />
    </Form>
  );
};

export default memo(ConfigOptionGraph);
