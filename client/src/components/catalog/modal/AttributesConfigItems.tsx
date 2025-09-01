'use client';
import React from 'react';

import { CaretRightOutlined } from '@ant-design/icons';
import { Collapse, Flex } from 'antd';

import { FieldDataTypes } from '@/constants/app';
import { IAttributeGroup, IAttributeValue } from '@/types/setup/attribute';

import GenericFormItem from '../../common/form/GenericFormItem';
import { Title } from '../../custom/Typography';

type Props = {
  attrValues?: IAttributeValue[];
  attributeGroups?: IAttributeGroup[];
};

const AttributesConfigItems: React.FC<Props> = ({ attributeGroups, attrValues }) => {
  return attributeGroups ? (
    attributeGroups.map((attrGrp) => (
      <Collapse
        key={attrGrp.id}
        className="mb-3"
        defaultActiveKey={[attributeGroups[0].name]}
        expandIcon={({ isActive }: { isActive?: boolean }) => <CaretRightOutlined rotate={isActive ? 90 : 0} />}
        items={[
          {
            key: attrGrp.name,
            label: attrGrp.name,
            children: (
              <>
                {attrGrp.attributes.map((attr) => {
                  const attrOptions: IAttributeValue[] | undefined = attrValues?.filter(
                    (val: IAttributeValue) => val.attributeId === attr.id
                  );
                  return (
                    <div key={attr.name} className="mb-4">
                      {attr.attributeType === FieldDataTypes.picklist && (
                        <GenericFormItem
                          field={{
                            name: [attrGrp.id, attr.id],
                            type: attr.attributeType,
                            // rules: [{ required: true }],

                            hide: false,
                            isEditable: true,
                            isViewable: true,
                            label: attr.name,
                            options: attrOptions,
                            optionsKeyField: 'id',
                            optionsNameField: 'name',
                            span: 24
                          }}
                        />
                      )}

                      {attr.attributeType === FieldDataTypes.checkbox && (
                        <>
                          <Title className="mb-2">{attr.name}</Title>
                          <Flex gap={24}>
                            {attrOptions?.map((checkboxVal) => (
                              <GenericFormItem
                                key={checkboxVal.id}
                                field={{
                                  name: [attrGrp.id, attr.id, checkboxVal.id],
                                  type: attr.attributeType,

                                  hide: false,
                                  isEditable: true,
                                  isViewable: true,
                                  label: checkboxVal.name,
                                  span: 24
                                }}
                              />
                            ))}
                          </Flex>
                        </>
                      )}
                    </div>
                  );
                })}
              </>
            )
          }
        ]}
      />
    ))
  ) : (
    <></>
  );
};

export default AttributesConfigItems;
