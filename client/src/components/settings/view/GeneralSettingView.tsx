/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';

import { Tabs } from 'antd';
import { find, orderBy } from 'lodash';

import DetailRenderer from '@/components/common/DetailRenderer';
import {
  getGeneralSettingMetadata,
  getGeneralSettingQuoteBagFlagMetadata,
  getGeneralSettingQuoteOthersFlagMetadata
} from '@/components/common/metadata/settings/generalSettings';
import ScrollSpy from '@/components/common/ScrollSpy';
import Table from '@/components/custom/Table';
import { ApiPathNames } from '@/constants/entity';
import useAppSelector from '@/hooks/useAppSelector';
import { useGetMetabenchApiQuery } from '@/redux/actions';
import { IFieldDefinition, IObjectSettings } from '@/types/metabench/metabench';
import { QuoteSettingsLayoutType, SettingsViewProps } from '@/types/settings';

import GeneralSettingModal from '../modal/general/GeneralSettingModal';

type Props = SettingsViewProps & {
  objectSettings?: IObjectSettings | undefined;
  openedModal: string | undefined;
  setOpenedModal: any;
};

const GeneralSettingView: React.FC<Props> = ({ openedModal, selectedTab, setOpenedModal }) => {
  const [layoutType, setLayoutType] = useState<QuoteSettingsLayoutType>(QuoteSettingsLayoutType.Header);
  const [sections, setSections] = useState<{ key: keyof IObjectSettings; label: string }[]>([
    { key: 'listFields', label: 'List' },
    { key: 'detailFields', label: 'Detail' },
    { key: 'createFields', label: 'Edit' }
  ]);
  const [objectSettings, setObjectSettings] = useState<IObjectSettings | undefined>();
  const [subEntity, setSubEntity] = useState<string | undefined>(undefined);

  const user = useAppSelector((state) => state.auth.loggedInUser);
  const objectSettingsQuery = useGetMetabenchApiQuery(
    {
      pathName: `${ApiPathNames.Idm.object_settings_by_role_entity}?roleId=${user?.roles[0]}&entity=${subEntity}`
    },
    { skip: selectedTab === 'Configuration' || !subEntity }
  );

  useEffect(() => {
    if (subEntity === 'quote-catalog') {
      setSections([{ key: 'listFields', label: 'List' }]);
    } else if (subEntity === 'quote-bag') {
      setSections([
        { key: 'customFields', label: 'Flags' },
        { key: 'listFields', label: 'List' }
      ]);
    } else if (subEntity === 'quote-others') {
      setSections([{ key: 'customFields', label: 'Flags' }]);
    } else {
      setSections([
        { key: 'listFields', label: 'List' },
        { key: 'detailFields', label: 'Detail' },
        { key: 'createFields', label: 'Edit' }
      ]);
    }
  }, [subEntity]);

  useEffect(() => {
    if (layoutType) {
      const _subEntity =
        selectedTab !== 'quote'
          ? selectedTab
          : layoutType === QuoteSettingsLayoutType.Catalog
            ? 'quote-catalog'
            : layoutType === QuoteSettingsLayoutType.Bag
              ? 'quote-bag'
              : layoutType === QuoteSettingsLayoutType.Others
                ? 'quote-others'
                : 'quote';
      setSubEntity(_subEntity);
    }
  }, [layoutType, selectedTab]);

  useEffect(() => {
    if (objectSettingsQuery.isSuccess) {
      const objectSettings = find(objectSettingsQuery.data, (e) => e.entityAPIName === subEntity);
      setObjectSettings(objectSettings);
    }
  }, [subEntity, layoutType, objectSettingsQuery]);

  return (
    <>
      {openedModal !== undefined && (
        <GeneralSettingModal
          entity={subEntity}
          onCancel={() => setOpenedModal(undefined)}
          onReload={objectSettingsQuery.refetch}
          objectSettings={objectSettings}
        />
      )}
      {selectedTab === 'quote' && (
        <Tabs
          className="[&_.ant-tabs-nav]:m-0 w-fit"
          size="small"
          activeKey={layoutType}
          onChange={(key) => setLayoutType(key as QuoteSettingsLayoutType)}
          items={Object.keys(QuoteSettingsLayoutType).map((layout) => ({
            id: layout,
            key: layout,
            label: layout
            // icon: mapEntityIcon({ entity: addSpacesString(layout), size: 12 })
          }))}
        />
      )}
      <div style={{ height: `calc(100% - 36px - ${selectedTab === 'quote' ? '28px' : '0px'}` }}>
        <ScrollSpy sections={sections.map((sec) => sec.label)} titles={sections.map((sec) => sec.label)}>
          {sections.map((section) => {
            if (section.key === 'customFields') {
              return (
                <DetailRenderer
                  key="quote-bag-flags"
                  selectionMap={{}}
                  items={
                    layoutType === QuoteSettingsLayoutType.Others
                      ? getGeneralSettingQuoteOthersFlagMetadata()
                      : getGeneralSettingQuoteBagFlagMetadata()
                  }
                  objectDetail={objectSettings?.customFields}
                />
              );
            }
            return (
              <Table
                key={section.label}
                table={{
                  // rowData: (objectSettings?.[section.key as keyof IObjectSettings] as IFieldDefinition[]) ?? [],
                  rowData:
                    orderBy(
                      objectSettings?.[section.key as keyof IObjectSettings] as IFieldDefinition[],
                      'sequenceNumber',
                      'asc'
                    ) ?? [],
                  columnDefs: getGeneralSettingMetadata({ entity: subEntity || '' })
                }}
              />
            );
          })}
        </ScrollSpy>
      </div>
    </>
  );
};

export default GeneralSettingView;
