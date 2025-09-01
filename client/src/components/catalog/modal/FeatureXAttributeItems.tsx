'use client';
import React, { Dispatch, SetStateAction, useEffect, useState } from 'react';

import { CaretRightOutlined, CheckOutlined } from '@ant-design/icons';
import { Checkbox, Col, Collapse, Flex, FormInstance, Row, Tag } from 'antd';
import { filter, find, isEmpty, some } from 'lodash';

import GenericFormItem from '@/components/common/form/GenericFormItem';
import { Text } from '@/components/custom/Typography';

type Props = {
  form: FormInstance;
  features: any[];
  selection?: boolean;
  featureGroupId: string;
  selectedAddons?: any[];
  setSelectedAddons?: Dispatch<SetStateAction<any[]>>;
};

const FeatureXAttributeItems: React.FC<Props> = ({
  form,
  selection,
  features,
  featureGroupId,
  selectedAddons,
  setSelectedAddons
}) => {
  const [firstRender, setFirstRender] = useState(true);

  useEffect(() => {
    setFirstRender(false);
  }, []);

  const handleSelectAddon = (checked: boolean, addon: any) => {
    if (setSelectedAddons) {
      setSelectedAddons((prev) => (checked ? [...prev, addon] : filter(prev, (f) => f.featureId !== addon.featureId)));
    }
  };
  const label = selection ? 'Add Ons' : 'Features';

  return (
    <Collapse
      defaultActiveKey={['features']}
      expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
      items={[
        {
          key: 'features',
          label: label,
          className: 'mb-3',
          children: (
            <Row gutter={[20, 20]}>
              {features.map((feature) => {
                const allAttrMappings = find(
                  feature.featureGroupAssociations,
                  (FGAssociation) => FGAssociation.featureGroupId === featureGroupId
                )?.attributeMappings;
                const firstAttrGrp = isEmpty(allAttrMappings) ? null : allAttrMappings[0];
                const availableCustomizeAttributes = find(
                  feature.availableOptionsToCustomize,
                  (_AG) => _AG.id === firstAttrGrp?.attributeGroupId
                );
                const attr = find(
                  availableCustomizeAttributes?.attributes,
                  (attr) => attr.id === firstAttrGrp?.attributes[0].id
                );
                const customizableOptions = attr?.attributeValues[0]?.data;
                const defaultSelectedAttr = firstAttrGrp?.attributes[0]?.attributeValues[0]?.id;
                const includedAddon = selection
                  ? some(selectedAddons, (addon) => addon.featureId === feature.featureId)
                  : true;

                // console.log(feature?.pli);

                // if (firstAttrGrp) {
                //   console.log({ firstAttrGrp, attr, defaultSelectedAttr });
                // }

                if (firstRender) {
                  form.setFieldValue(
                    feature.featureId,
                    firstAttrGrp ? { [firstAttrGrp.attributeGroupId]: { [attr.id]: defaultSelectedAttr } } : true
                  );
                }

                return (
                  <Col key={feature.featureId} span={24}>
                    <Flex gap={8} className="mb-2">
                      {selection && (
                        <Checkbox
                          checked={includedAddon}
                          onChange={(e) => handleSelectAddon(e.target.checked, feature)}
                        />
                      )}
                      {!selection && <CheckOutlined twoToneColor="#52c41a" />}
                      <Text level={2} strong>
                        {feature.featureName}
                      </Text>
                      {feature?.pli && (
                        <Tag color="processing" className="m-0">
                          ${feature.pli.listPrice} / {feature.pli.sellingFrequency}
                        </Tag>
                      )}
                    </Flex>
                    {firstAttrGrp && (
                      <GenericFormItem
                        field={{
                          name: [feature.featureId, firstAttrGrp.attributeGroupId, attr.id],
                          type: attr.attributeType,
                          isEditable: true,
                          isViewable: true,
                          isDisabled: !includedAddon,
                          label: attr.name,
                          options: customizableOptions,
                          optionsKeyField: 'id',
                          optionsNameField: 'name',
                          span: 24
                        }}
                        // select={{ defaultValue: defaultSelectedAttr }}
                      />
                    )}
                  </Col>
                );
              })}
            </Row>
          )
        }
      ]}
    />
  );
};

export default FeatureXAttributeItems;
