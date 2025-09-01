import React from 'react';

import { Editor } from '@tiptap/react';
import { Switch, Select, Popover } from 'antd';
import styled from 'styled-components';

import { TabGroup as TabGroupType } from './tabs-config';
import { ToolbarButton } from './ToolbarButton';

const GroupContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 8px 12px 0;
  height: 64px;
  flex-shrink: 0;
  position: relative;
  overflow-x: auto;
  border-right: 1.5px solid ${({ theme }) => theme.antd.colorBorder};

  &:last-child {
    border-right: none;
  }
`;

const ButtonsContainer = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 4px;
  justify-content: flex-start;
  align-items: center;
`;

const GroupLabel = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.antd.colorTextSecondary};
  text-align: center;
  font-weight: 400;
  white-space: nowrap;
  margin-top: auto;
  margin-bottom: 0;
  padding-bottom: 2px;

  @media (max-width: 768px) {
    font-size: 10px;
    padding-bottom: 1px;
  }
  @media (max-width: 576px) {
    font-size: 9px;
    display: none;
  }
`;

const FontDropdownContainer = styled.div`
  display: flex;
  flex-direction: row;
  gap: 4px;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 175px;

  @media (max-width: 768px) {
    gap: 2px;
    max-width: 140px;
  }

  @media (max-width: 576px) {
    gap: 1px;
    max-width: 120px;
  }
`;

const StyledSelect = styled(Select)`
  .ant-select-selector {
    border: 1px solid #d1d1d1 !important;
    border-radius: 4px !important;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
    transition: all 0.2s ease !important;
    font-size: 12px !important;

    &:hover {
      border-color: #40a9ff !important;
      box-shadow: 0 1px 4px rgba(64, 169, 255, 0.3) !important;
    }
  }

  &.ant-select-focused .ant-select-selector {
    border-color: #40a9ff !important;
    box-shadow: 0 0 0 2px rgba(64, 169, 255, 0.2) !important;
  }

  &.ant-select-open .ant-select-selector {
    border-color: #40a9ff !important;
    box-shadow: 0 0 0 2px rgba(64, 169, 255, 0.2) !important;
  }

  .ant-select-selection-placeholder {
    color: #bfbfbf !important;
  }

  .ant-select-dropdown {
    z-index: 9999 !important;
  }

  @media (max-width: 768px) {
    .ant-select-selector {
      font-size: 11px !important;
    }
  }

  @media (max-width: 576px) {
    .ant-select-selector {
      font-size: 10px !important;
    }
  }
`;

interface TabGroupProps {
  group: TabGroupType;
  editor: Editor;
  isTracking?: boolean;
  settingsTrackChanges?: React.ReactNode;
  onColorChange?: (color: string) => void; //eslint-disable-line
}

export const TabGroup: React.FC<TabGroupProps> = ({
  group,
  editor,
  isTracking, //eslint-disable-line
  settingsTrackChanges,
  onColorChange
}) => {
  const iconSize = 15;
  const renderButton = (button: any) => {
    if (button.type === 'switch') {
      return (
        <div key={button.id} className="flex flex-col items-center">
          <Switch
            checked={button.switchProps?.checked}
            checkedChildren={button.switchProps?.checkedChildren}
            unCheckedChildren={button.switchProps?.unCheckedChildren}
            onChange={button.onClick}
            title={button.title}
          />
          <span className="text-xs mt-1">{button.title}</span>{' '}
        </div>
      );
    }
    if (button.id === 'color') {
      return (
        <div key={button.id} className="flex flex-col items-center">
          <input
            type="color"
            className="w-[15px] h-[15px] border rounded cursor-pointer"
            value={editor.getAttributes('textStyle').color || '#ff0000'}
            onInput={(e) => {
              button.onClick(editor, e.currentTarget.value);
              onColorChange?.(e.currentTarget.value);
            }}
            title={button.title}
          />
        </div>
      );
    }
    if (button.id === 'settings') {
      return (
        <div key={button.id}>
          <Popover
            content={settingsTrackChanges}
            trigger="click"
            placement="right"
            getPopupContainer={() => document.body}
            styles={{ root: { zIndex: 2000 } }}
            // getPopupContainer={(triggerNode) => triggerNode.parentElement || document.body}
          >
            <ToolbarButton title={button.title} icon={button.icon} iconSize={iconSize} onClick={() => {}} />
          </Popover>
        </div>
      );
    }
    if (button.type === 'dropdown') {
      const isFont = button.id === 'fontFamily';
      const isFontSize = button.id === 'fontSize';

      const dropdownValue = isFontSize
        ? button.options?.find((opt: any) => button.isActive?.(editor, opt.value))?.value
        : button.options?.find((opt: any) => button.isActive?.(editor, opt.value))?.value;

      return (
        <div key={button.id} className="flex flex-col items-center">
          <StyledSelect
            style={{ width: isFont ? 95 : isFontSize ? 65 : 120 }}
            placeholder={isFont ? 'Font' : isFontSize ? 'Size' : 'Select'}
            value={dropdownValue}
            onChange={(value) => {
              const selectedValue = typeof value === 'string' ? value : null;
              if (selectedValue) {
                button.onClick(editor, selectedValue);

                if (isFont) {
                  document.documentElement.style.setProperty('--selected-font-family', selectedValue);
                }
              }
            }}
            size="small"
            styles={{ popup: { root: { zIndex: 9999 } } }}
            allowClear={isFontSize}
            placement="bottomLeft"
          >
            {button.options?.map((option: any) => (
              <Select.Option key={option.value} value={option.value} style={isFont ? { fontFamily: option.value } : {}}>
                {option.label}
              </Select.Option>
            ))}
          </StyledSelect>
        </div>
      );
    }

    return (
      <ToolbarButton
        key={button.id}
        title={button.title}
        icon={button.icon}
        iconSize={button.iconSize || iconSize}
        isActive={button.isActive ? button.isActive(editor) : false}
        disabled={button.disabled ? button.disabled(editor) : false}
        onClick={() => button.onClick(editor)}
      />
    );
  };
  const renderFontButtons = () => {
    if (group.id !== 'font') {
      return group.buttons.map(renderButton);
    }

    const fontDropdowns = group.buttons.filter((btn) => btn.type === 'dropdown');
    const otherButtons = group.buttons.filter((btn) => btn.type !== 'dropdown');

    const elements = [];

    if (fontDropdowns.length > 0) {
      elements.push(
        <FontDropdownContainer key="font-dropdowns">{fontDropdowns.map(renderButton)}</FontDropdownContainer>
      );
    }

    otherButtons.forEach((button) => {
      elements.push(renderButton(button));
    });

    return elements;
  };
  return (
    <GroupContainer>
      <ButtonsContainer>{renderFontButtons()}</ButtonsContainer>
      <GroupLabel>{group.label}</GroupLabel>
    </GroupContainer>
  );
};
