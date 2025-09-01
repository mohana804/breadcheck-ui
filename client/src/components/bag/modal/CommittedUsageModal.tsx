import React, { useEffect, useState } from 'react';

import { InfoCircleOutlined } from '@ant-design/icons';
import { Col, Row } from 'antd';
import { filter, includes, isEmpty, map } from 'lodash';
import { BiDollar } from 'react-icons/bi';

import Button from '@/components/custom/Button';
import Modal from '@/components/custom/Modal';
import Select from '@/components/custom/Select';
import { SelectionNames } from '@/constants/selection';
import { useGetSelectOptionsQuery } from '@/redux/actions';
import { ILineItem } from '@/types/catalog';
import { Mode } from '@/types/modal';

type CommittedUsageModalProps = {
  basePrice?: number;
  closeModal: () => void;
  committedUsageEntries: any[];
  lineItems: any[];
  onReset: () => void;
  productId: string;
  productConfigurationId: string;
  selectedCommittedUsageTenure: any;
  lineItem: ILineItem;
  mode: Mode;
  open: boolean;
};

type SelectItem = {
  displayName: any;
  id: any;
  selectValue: string;
};

const CommittedUsageModal: React.FC<CommittedUsageModalProps> = ({
  closeModal,
  committedUsageEntries,
  lineItem,
  open
}) => {
  const [usageScope, setUsageScope] = useState<{
    committedUsageOptions: SelectItem[];
    defaultValue: string | null;
    price: number | null;
  }>({
    committedUsageOptions: [],
    defaultValue: null,
    price: null
  });

  const { data: selectionMap = false, isSuccess: isAllSelectOptionsSuccess = false } = useGetSelectOptionsQuery(true);

  useEffect(() => {
    if (isAllSelectOptionsSuccess && !isEmpty(selectionMap)) {
      let committedUsageOptions: SelectItem[];

      if (!isEmpty(committedUsageEntries)) {
        const mappedAvailableValues = map(
          committedUsageEntries,
          (committedUsageEntry) => `${committedUsageEntry.tenure}_${committedUsageEntry.tenureUnit}`
        );
        // @ts-ignore
        committedUsageOptions = filter(selectionMap?.[SelectionNames.Setup.Pli.Cons.committed_usage], (selectItem) =>
          selectItem.selectValue === SelectionNames.Setup.Pli.Cons.committed_usage_as_is_value
            ? selectItem
            : includes(mappedAvailableValues, selectItem.selectValue)
        );
      } else {
        // @ts-ignore
        const allOptions = selectionMap?.[SelectionNames.Setup.Pli.Cons.committed_usage];
        committedUsageOptions = filter(
          allOptions,
          (selectItem: any) => selectItem.selectValue === SelectionNames.Setup.Pli.Cons.committed_usage_as_is_value
        );
      }
      setUsageScope((existingState) => ({
        ...existingState,
        committedUsageOptions
      }));
    }
  }, [committedUsageEntries, selectionMap, isAllSelectOptionsSuccess]);

  useEffect(() => {
    if (!isEmpty(lineItem)) {
      setUsageScope((existingState) => {
        return {
          ...existingState,
          defaultValue: lineItem?.committedUsageTenure ?? SelectionNames.Setup.Pli.Cons.committed_usage_as_is_value,
          price: lineItem?.listPrice
        };
      });
    }
  }, [lineItem]);

  const options = usageScope?.committedUsageOptions.map((option) => ({
    value: option?.id,
    label: option?.displayName
  }));

  return (
    <Modal
      className="h-[500px] p-5 modal-committed-usage"
      width={500}
      open={open}
      title="Manage Committed Usage"
      onCancel={closeModal}
      footer={null}
    >
      <Row className="h-[100%]">
        <Col span={20} className="gutter-col">
          {usageScope?.defaultValue && (
            <div className="mb-5">
              <div className="mb-2">
                Select Committed Usage
                <span className="text-sky-600  ml-2 mr-1">
                  <InfoCircleOutlined />:
                </span>
              </div>

              <Select
                allowClear
                style={{ width: '329px', height: '40px' }}
                placeholder="Search Select Committed Usage"
                options={options}
              />
            </div>
          )}
        </Col>
        <Col span={20} className="gutter-col mt-5">
          <div className="static-label">Effective Base Price</div>
          <span className="static-value">
            <div className="text-3xl mt-3">
              <BiDollar color="rgba(43,7,165,1)" />
              <span className="text-sky-700">{usageScope?.price}</span>
            </div>
          </span>
        </Col>
        <div className="mt-28 ml-44">
          <Button className="flex items-center w-[65px] h-[40px] border-cyan-400">
            <span>Reset</span>
          </Button>
          <Button className="flex items-center w-[65px] h-[40px] border-gray-200 bg-gray-200 justify-center">
            <span>Cancel</span>
          </Button>
          <Button className="flex items-center w-[65px] h-[40px] border-blue-700">
            <span className="border-blue-700">Save</span>
          </Button>
        </div>
      </Row>
    </Modal>
  );
};

export default CommittedUsageModal;
