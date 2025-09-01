import React, { useState } from 'react';

import { DatePicker } from 'antd';
import dayjs, { Dayjs } from 'dayjs';

import { mapToUnixDate } from '@/utils/dateUtils';

import Loading from '../common/loading/Loading';
import Button from '../custom/Button';
import Modal from '../custom/Modal';

interface DisablePastDatePickerProps {
  // eslint-disable-next-line no-unused-vars
  handleDateSelected: (unixDate: number) => void;
  open: boolean;
  handleClose: () => void;
  title: string;
  isLoading?: boolean;
}

const DisablePastDatePicker: React.FC<DisablePastDatePickerProps> = ({
  handleDateSelected,
  open,
  handleClose,
  title,
  isLoading = false
}) => {
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);

  // Disables all dates before today
  const disablePastDates = (current: Dayjs | null) => {
    return !!current && current.isBefore(dayjs().startOf('day'));
  };

  // Handles date selection
  const handleDateSelect = (date: Dayjs | null) => {
    setSelectedDate(date);
  };

  return (
    <Modal width={400} open={open} title={`${title}`} onCancel={handleClose} footer={null}>
      <div className="date-picker-container">
        <DatePicker
          disabledDate={disablePastDates}
          onChange={handleDateSelect}
          value={selectedDate}
          placeholder="Activation Date"
          style={{ width: '100%' }}
        />
        <div style={{ display: 'flex', justifyContent: 'end' }}>
          <Button
            onClick={() => handleDateSelected(mapToUnixDate(selectedDate))}
            style={{ marginTop: '16px' }}
            type="primary"
          >
            Activate
          </Button>
        </div>
      </div>
      {isLoading && <Loading />}
    </Modal>
  );
};

export default DisablePastDatePicker;
