import React, { useEffect, useState } from 'react';

import { PlusOutlined } from '@ant-design/icons';
import { Form as AntForm, Button, Flex, theme } from 'antd';
import { differenceBy, each, filter, flatMap, groupBy, isEmpty, map, sortBy } from 'lodash';

import ModalForm from '@/components/common/modal/ModalForm';
import { Text, Title } from '@/components/custom/Typography';
import { ApiPathNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import {
  useDeleteMetabenchObjectsMutation,
  useGetMetabenchObjectByCustomPathQuery,
  usePostMetabenchApiMutation,
  useUpsertUserPreferenceMutation
} from '@/redux/actions';
import { IMetadata } from '@/types/common';
import { IPreferences } from '@/types/settings';
import { getLocalStorage } from '@/utils/localStorage';

import StagesRenderer from './StagesRenderer';
import { generateModalTitle } from '../../common/modal/helper';
import { getConfigureContractStatusMetadata, getConfigureStatusMetadata } from '../../common/setting/preference';

type Props = {
  open: boolean;
  entity: 'quote' | 'contract';
  preferences: IPreferences;
  onCancel: () => any;
  onRefetch: () => any;
};

const ConfigureStatusModal: React.FC<Props> = ({ ...props }) => {
  const { preferences, entity, open, onCancel, onRefetch } = props;
  const entityName = `${entity?.charAt(0)?.toUpperCase() + entity?.slice(1)} Status`;

  const user = useAppSelector((state) => state.auth.loggedInUser);

  const [form] = AntForm.useForm<any>();

  const { token } = theme.useToken();

  const [stageList, setStageList] = useState<string[]>([]);
  const [formItems, setFormItems] = useState<IMetadata[]>([]);

  const allChevronsByNameQuery = useGetMetabenchObjectByCustomPathQuery({
    pathName: `${ApiPathNames.Metabench.chevron_by_name}?isActive=true&entityName=${entity}`
  });

  const [updateUserPreference, { isLoading }] = useUpsertUserPreferenceMutation();
  const [upsertChevronByName, { isLoading: isLoadingUpsert }] = usePostMetabenchApiMutation();
  const [deleteChevronsByIds, { isLoading: isLoadingDelete }] = useDeleteMetabenchObjectsMutation();

  useEffect(() => {
    if (allChevronsByNameQuery.isSuccess) {
      const attrMetadata = entity === 'contract' ? getConfigureContractStatusMetadata() : getConfigureStatusMetadata();
      const fields = filter(attrMetadata, (e: IMetadata) => e?.isEditable);
      setFormItems(fields);

      form.setFieldsValue({
        displayQuoteStatusBar: true,
        isActive: true
      });
      if (preferences && preferences.settings) {
        form.setFieldsValue({
          displayQuoteStatusBar: preferences.settings.displayQuoteStatusBar
        });
      }
      const grouped = groupBy(
        sortBy(allChevronsByNameQuery.data, (item) => Number(item.sequence)),
        'name'
      );
      const formValues: Record<string, { stageName: string; statuses: any[] }> = {};
      each(grouped, (stts, stageName) => {
        stageList.push(stageName);
        formValues[stageName] = { stageName, statuses: map(stts, (stt) => ({ ...stt, name: stt.entityStatus })) };
      });
      form.setFieldsValue(formValues);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences, allChevronsByNameQuery]);

  const handleSubmit = async () => {
    const formValues = form.getFieldsValue();
    const { displayQuoteStatusBar, ...statusFormValues } = formValues;

    // preferences
    const payload = {
      ...preferences,
      isActive: true,
      settings: {
        displayQuoteStatusBar: displayQuoteStatusBar ?? preferences?.settings?.displayQuoteStatusBar
      },
      userId: preferences?.userId ?? getLocalStorage('email')
    };
    const response: any = await updateUserPreference(payload);
    dispatchResponseMessage({ response, entity: 'Preferences', type: 'save' });

    // chevron
    let sequence = 0;
    const chevronPayload = flatMap(statusFormValues, (values) => {
      return map(values.statuses, (stt) => {
        return {
          ...stt,
          name: values.stageName,
          entityStatus: stt.name,
          entityName: entity,
          sequence: sequence++,
          userId: user?.email
        };
      });
    });
    const chevronRespnse: any = await upsertChevronByName(chevronPayload);

    const deletedChevron: any[] = differenceBy(allChevronsByNameQuery.data, chevronPayload, 'id');
    if (!isEmpty(deletedChevron)) await deleteChevronsByIds(map(deletedChevron, (stt) => stt.id));

    dispatchResponseMessage({ response: chevronRespnse, entity: 'Status settings', type: 'save' });
    form.resetFields();
    onRefetch();
    onCancel();
  };

  const handleAddStage = () => {
    const newStage = `stage_${stageList.length + 1}`;
    setStageList([...stageList, newStage]);

    form.setFieldsValue({ [newStage]: { stageName: '', statuses: [] } });
  };

  const handleRemoveStage = (stageName: string) => {
    setStageList(stageList.filter((stage) => stage !== stageName));

    const currentValues = form.getFieldsValue();
    delete currentValues[stageName];
    form.setFieldsValue(currentValues);
  };

  return (
    <ModalForm
      title={generateModalTitle(['Settings', `Configure ${entityName}`])}
      fields={formItems}
      form={form}
      open={open}
      formTitle="Details"
      onCancel={onCancel}
      onSubmit={handleSubmit}
      submitting={isLoading || isLoadingUpsert || isLoadingDelete}
    >
      <Title className="mb-2">{entityName}</Title>

      <Flex
        vertical
        style={{ background: token.colorFillQuaternary, border: `1px solid ${token.colorBorder}` }}
        className="rounded-[6px] p-3"
        gap={8}
      >
        <Text level={2}>Stages</Text>
        {stageList.map((stage) => (
          <StagesRenderer key={stage} stageName={stage} infoForm={form} removeStage={handleRemoveStage} />
        ))}
        <Button icon={<PlusOutlined />} className="w-max" onClick={handleAddStage}>
          Add Stage
        </Button>
      </Flex>
    </ModalForm>
  );
};

export default ConfigureStatusModal;
