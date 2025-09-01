import React from 'react';

import { Typography, InputNumber, Checkbox, Tooltip } from 'antd';
import { find, groupBy } from 'lodash';
import styled from 'styled-components';

import type { ElementData } from './PreviewFileModal';

const { Text } = Typography;

const RecipientContainer = styled.div`
  width: 80%;
  padding: 4px 6px;
  background: ${(props) => props.theme.antd.colorFillQuaternary};
  border-radius: 6px;
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
`;

const RecipientWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
`;

const OrderInput = styled(InputNumber)`
  width: 20%;
  flex-shrink: 0;
  border: 1px solid ${(props) => props.theme.antd.colorBorder} !important;
  border-radius: 6px;

  &:hover {
    border-color: ${(props) => props.theme.antd.colorPrimaryBorderHover} !important;
  }

  &:focus,
  &:focus-within {
    border-color: ${(props) => props.theme.antd.colorPrimary} !important;
    box-shadow: 0 0 0 2px ${(props) => props.theme.antd.colorPrimaryBg};
  }

  .ant-input-number-input {
    text-align: center;
    font-size: 14px;
    font-weight: 500;
    padding: 4px 8px;
    border: none !important;
  }

  .ant-input-number-handler-wrap {
    display: none;
  }
`;

const RecipientName = styled(Text)`
  font-weight: 500;
  font-size: 14px;
  color: ${(props) => props.theme.antd.colorTextHeading};
`;

const NoRecipientsText = styled(Text)`
  color: ${(props) => props.theme.antd.colorTextTertiary};
  font-style: italic;
`;

const EmailText = styled(Text)`
  font-size: 12px;
  color: ${(props) => props.theme.antd.colorTextSecondary};
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
`;

type Props = {
  elementsByPage: { [key: number]: ElementData[] };
  allUsersData: any[];
  onOrderChange?: (recipientId: string, order: number) => void; //eslint-disable-line
  recipientOrders?: { [key: string]: string };
  isHtmlMode?: boolean;
  htmlContent?: string;
  useRouting?: boolean;
  onRoutingChange?: (checked: boolean) => void; //eslint-disable-line
};

const RecipientManager: React.FC<Props> = ({
  elementsByPage,
  allUsersData,
  onOrderChange,
  recipientOrders = {},
  isHtmlMode = false,
  htmlContent = '',
  useRouting = true,
  onRoutingChange
}) => {
  const parseHtmlFields = () => {
    if (!isHtmlMode || !htmlContent) return [];

    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const fieldTags = Array.from(doc.querySelectorAll('span.field-id'));

    const htmlFields: any[] = [];

    fieldTags.forEach((el) => {
      const classList = Array.from(el.classList);
      const fieldTypeClass = classList.find((cls) => cls !== 'field-id' && cls.endsWith('_id'));
      const recipientClass = classList.find((cls) => cls.startsWith('recipient-'));
      const userClass = classList.find((cls) => cls.startsWith('user-'));

      if (!fieldTypeClass || !recipientClass) return;

      const parts = fieldTypeClass.replace('_id', '').split('_');
      if (parts.length < 2) return;

      const fieldType = parts[0];
      const userId = userClass ? userClass.replace('user-', '') : '';
      const recipientOrder = recipientClass.replace('recipient-', '');

      htmlFields.push({
        id: fieldTypeClass,
        fieldType,
        assignedId: userId,
        assignedType: 'customer',
        recipientOrder,
        fieldClass: fieldTypeClass
      });
    });

    return htmlFields;
  };

  const getRecipients = () => {
    if (isHtmlMode) {
      const htmlFields = parseHtmlFields();
      const elementsByRecipient = groupBy(htmlFields, 'assignedId');

      return Object.entries(elementsByRecipient).map(([assignedId, elements]) => {
        const userData = find(allUsersData, (user) => user.id === assignedId);
        const firstElement = elements[0];

        return {
          id: assignedId,
          name: userData?.firstName || userData?.name || 'Unknown User',
          email: userData?.email || '',
          type: firstElement?.assignedType || 'customer',
          fieldsCount: elements.length,
          fields: elements
        };
      });
    } else {
      const allElements = Object.values(elementsByPage).flat();
      const recipientMap = new Map<string, ElementData[]>();

      allElements.forEach((element) => {
        if (!recipientMap.has(element.assignedId)) {
          recipientMap.set(element.assignedId, []);
        }
        recipientMap.get(element.assignedId)!.push(element);
      });

      return Array.from(recipientMap.entries()).map(([assignedId, elements]) => {
        const userData = find(allUsersData, (user) => user.id === assignedId);
        const firstElement = elements[0];

        return {
          id: assignedId,
          name: userData?.firstName || userData?.name || firstElement?.name || 'Unknown User',
          email: userData?.email || firstElement?.email || '',
          type: firstElement?.assignedType || 'customer',
          fieldsCount: elements.length,
          fields: elements
        };
      });
    }
  };
  const recipients = getRecipients();

  if (recipients.length === 0) {
    return (
      <RecipientContainer>
        <NoRecipientsText>No recipients added yet.</NoRecipientsText>
      </RecipientContainer>
    );
  }
  return (
    <div>
      <Checkbox checked={useRouting} onChange={(e) => onRoutingChange && onRoutingChange(e.target.checked)}>
        Set Signing Order
      </Checkbox>
      {recipients.map((recipient) => (
        <RecipientWrapper key={recipient.id}>
          <OrderInput
            min={1}
            max={99}
            value={useRouting ? Number(recipientOrders[recipient.id]) || 1 : undefined}
            onChange={(value) => onOrderChange && onOrderChange(recipient.id, Number(value) || 1)}
            size="small"
            disabled={!useRouting}
            placeholder={useRouting ? undefined : ''}
          />
          <RecipientContainer>
            <div>
              <RecipientName>{recipient.name}</RecipientName>
              {recipient.email && (
                <Tooltip title={recipient.email} placement="top">
                  <EmailText>{recipient.email}</EmailText>
                </Tooltip>
              )}
            </div>
          </RecipientContainer>
        </RecipientWrapper>
      ))}
    </div>
  );
};

export default RecipientManager;
