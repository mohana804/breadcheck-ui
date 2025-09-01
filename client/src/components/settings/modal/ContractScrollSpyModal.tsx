import React from 'react';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { generateModalTitle } from '@/components/common/modal/helper';
import { getColumn } from '@/components/common/table/tableHelper';
import Modal from '@/components/custom/Modal';
import { ApiPathNames } from '@/constants/entity';
import { ClmRenderType } from '@/constants/renderType';
import { dispatchResponseMessage } from '@/helpers/common/api';
import useAppSelector from '@/hooks/useAppSelector';
import { usePostMetabenchApiMutation } from '@/redux/actions';
import { IObjectSettings } from '@/types/metabench/metabench';

const contractScrollSpySections = [
  ClmRenderType.Contract,
  ClmRenderType.TC,
  ClmRenderType.LineItems,
  ClmRenderType.Documents,
  ClmRenderType.Obligation,
  ClmRenderType.AuditLogs
];

export type ContractScrollSpyModalProps = {
  objectSettings: IObjectSettings | undefined;
  onCancel: () => void;
  onRefetch: () => void;
};
const ContractScrollSpyModal: React.FC<ContractScrollSpyModalProps> = ({ objectSettings, onCancel, onRefetch }) => {
  const user = useAppSelector((state) => state.auth.loggedInUser);
  // STATES
  const [selected, setSelected] = React.useState<{ id: string; name: string }[]>([]);

  // QUERIES
  const [postMetabenchObject, { isLoading: postingMetabench }] = usePostMetabenchApiMutation();

  // EFFECTS
  React.useEffect(() => {
    let sections: string[] = contractScrollSpySections;
    if (objectSettings) {
      sections = objectSettings.customFields?.scrollSpy;
    }

    setSelected(sections.map((item) => ({ id: item, name: item })));
  }, [objectSettings]);

  // METHODS
  const onSave = async () => {
    let payload: any = {
      ...objectSettings,
      entityAPIName: 'contract',
      roleId: user.roles[0],
      customFields: {
        scrollSpy: selected.map((ele) => ele.id)
      }
    };

    // console.log(payload);
    const response = await postMetabenchObject({
      pathName: ApiPathNames.Idm.object_settings,
      payload
    });
    dispatchResponseMessage({ response, entity: `Contract Scroll Spy`, type: 'save' });
    onCancel();
    onRefetch();
  };

  return (
    <Modal
      open
      onOk={onSave}
      title={generateModalTitle(['Settings', 'Contract Scroll Spy'])}
      onCancel={onCancel}
      okButtonProps={{ loading: postingMetabench }}
    >
      <div className="h-[400px]">
        <CommonDragDropGrids
          entityName="section"
          dragDropData={contractScrollSpySections.map((item) => ({ id: item, name: item }))}
          selectedRows={selected}
          setSelectedRows={setSelected}
          sourceGridColumns={[getColumn('name', 'Available Sections', 150)]}
          dropGridColumns={[getColumn('name', 'Displayed Sections', 150)]}
        />
      </div>
    </Modal>
  );
};

export default ContractScrollSpyModal;
