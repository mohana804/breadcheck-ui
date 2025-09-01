import React, { useState } from 'react';

import { Flex, Tag, theme } from 'antd';
import Image from 'next/image';

import { CollapsibleSidebar, LeftSideItem } from '@/components/catalog/view/CatalogProductsList';
import { SearchBox } from '@/components/custom/Input';
import Modal from '@/components/custom/Modal';
import { Text, Title } from '@/components/custom/Typography';
import { mapEntityIcon } from '@/helpers/common/icon';
import { ProductType } from '@/types/setup';

import CostProductModal from './agentX/CostProductModal';
import { productTemplates } from './constants';
import FeatureXModal from './featurex/FeatureXModal';
import { mapFeatureOfferingPlaceholder } from './featurex/util';

type TemplateType = 'All' | 'Standalone' | 'Bundle' | 'FeatureX' | 'Cost';

export type ProductTemplateModalProps = {
  onClose: () => void;
};

const ProductTemplateModal: React.FC<ProductTemplateModalProps> = ({ onClose }) => {
  const { token } = theme.useToken();

  const [openedModal, setOpenedModal] = useState<{ id: string; type: string }>();
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('All');

  const templateIcon = (type: ProductType) => {
    return mapEntityIcon({ entity: type.toLowerCase(), token, size: 20 });
  };
  return (
    <Modal open title="Product Template" onCancel={onClose}>
      {openedModal && openedModal.type === 'FeatureX' && (
        <FeatureXModal
          placeholder={mapFeatureOfferingPlaceholder[openedModal.id]}
          onClose={() => setOpenedModal(undefined)}
        />
      )}
      {openedModal && openedModal.type === 'Cost' && <CostProductModal onClose={() => setOpenedModal(undefined)} />}

      <Flex className="justify-between items-center mb-4">
        <Title>Templates</Title>
        <SearchBox className="w-[300px]" placeholder="Search something..." />
      </Flex>

      <Flex className="gap-[10px]">
        <CollapsibleSidebar>
          {['All', 'Standalone', 'Bundle', 'FeatureX', 'Cost'].map((template) => (
            <LeftSideItem
              key={template}
              onClick={() => setSelectedTemplate(template as TemplateType)}
              style={{ backgroundColor: selectedTemplate === template ? token.colorPrimaryBg : undefined }}
            >
              {template}
            </LeftSideItem>
          ))}
        </CollapsibleSidebar>
        <Flex className="flex-wrap gap-6">
          {productTemplates
            .filter((t) => t.type === selectedTemplate || selectedTemplate === 'All')
            .map((template) => (
              <div
                key={template.id}
                className="rounded-lg shadows cursor-pointer"
                style={{ border: `1px solid ${token.colorBorderBg}` }}
                onClick={
                  template.comingSoon ? undefined : () => setOpenedModal({ id: template.id, type: template.type })
                }
              >
                <div className="relative p-[8px] pt-[10px] pb-[4px] bg-neutral-100">
                  {template.comingSoon && (
                    <Flex className="absolute inset-0 items-center justify-center bg-neutral-100/70">
                      <Text strong>Coming Soon</Text>
                    </Flex>
                  )}
                  <Image src={template.img} alt={template.name} width={210} height={110} />
                </div>
                <div className="p-[10px]">
                  <Flex className="items-center gap-2 mb-2">
                    {templateIcon(template.type)}
                    <Text level={2}>{template.name}</Text>
                  </Flex>
                  <Tag color={template.tagColor} className="py-0 px-2">
                    {template.type}
                  </Tag>
                </div>
              </div>
            ))}
        </Flex>
      </Flex>
    </Modal>
  );
};

export default ProductTemplateModal;
