/* eslint-disable */

import { ButtonProps, TooltipProps } from 'antd';

export type ActionHandlersType = {
  onCancel?: (id: string) => any;
  onView?: (id: string) => any;
  onEdit?: (id: string) => any;
  onDelete?: (id: string) => any;
  onClone?: (id: string) => any;
  onAdd?: (data: any) => any;
  onConfigure?: (data: any) => any;
  onCustom?: (data: any) => any;
  customActions?: (data: any) => { hide?: boolean; tooltipProps?: TooltipProps; buttonProps?: ButtonProps }[];
};

/* eslint-enable */
