'use client';
import React, { useEffect, useRef, useState } from 'react';

import { DeleteOutlined, EditOutlined, GroupOutlined } from '@ant-design/icons';
import { RowNode } from 'ag-grid-community';
import { Button, Flex } from 'antd';
import { differenceBy, each, filter, find, flatMap, isEmpty, map, size, some, startCase, uniqBy } from 'lodash';

import CommonDragDropGrids from '@/components/common/agGird/CommonDragDropGrids';
import { generateModalTitle } from '@/components/common/modal/helper';
import Modal from '@/components/custom/Modal';
import { Title } from '@/components/custom/Typography';
import { allLeftMenuItems, allTopMenuItems } from '@/components/dashboard/items';
import { dispatchResponseMessage } from '@/helpers/common/api';
import { useGetAllRbacObjectsQuery, useUpsertUserPreferenceMutation } from '@/redux/actions';
import { ISidebarItem } from '@/types/sidebar';
import { getLocalStorage } from '@/utils/localStorage';

import GroupMenuFormModal from './GroupMenuFormModal';

type ItemGroup = {
  id: string;
  name: string;
  isActive: boolean;
  description: string;
  symbol: string | null;
  items: any[];
};

type Props = {
  open: boolean;
  type: 'left' | 'header';
  preferences: any;
  onCancel: () => any;
  onRefetch: () => any;
};

const AssociatedMenusModal: React.FC<Props> = ({ open, type, preferences, onCancel, onRefetch }) => {
  const [itemGroups, setItemGroups] = useState<ItemGroup[]>([]);
  const [editedGroup, setEditedGroup] = useState<ItemGroup>();
  const [dragDropData, setDragDropData] = useState<(ISidebarItem & { parent: Boolean; tree: string[] })[]>([]);
  const [openGroupForm, setOpenGroupForm] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<any[]>([]);

  const itemGroupsRef = useRef<ItemGroup[]>([]);
  const menuSettingsQuery = useGetAllRbacObjectsQuery({
    pathName: 'users/permissions/menuitems'
  });
  const [updateUserPreference] = useUpsertUserPreferenceMutation();

  useEffect(() => {
    if (preferences) {
      const leftMenuFields = map(preferences.customFields?.leftMenu, (item) => item);
      const topMenuFields = map(preferences.customFields?.topMenu, (item) => item);
      let sequence = 1;
      const defaultTopMenuFields = map(allTopMenuItems, (item: any) => ({
        id: isEmpty(item.children) ? item.key : item.label,
        labelName: isEmpty(item.children) ? item.label.props?.children : item.label,
        href: isEmpty(item.children) ? item.key : '',
        children: transformHeaderItems(item.children || []),
        sequence: sequence++
      }));

      const fields =
        type == 'left'
          ? isEmpty(leftMenuFields)
            ? allLeftMenuItems
            : leftMenuFields
          : isEmpty(topMenuFields)
            ? defaultTopMenuFields
            : topMenuFields;

      if (!isEmpty(fields)) {
        const options: any[] = [];
        const existedGroups: ItemGroup[] = [];
        each(fields, (field) => {
          if (!isEmpty(field.children)) {
            options.push({ ...field, parent: true, tree: [field.id] });
            const groupChildren: any[] = [];
            each(field.children, (item) => {
              const groupItem = { ...item, parent: true, tree: [field.id, item.id] };
              options.push(groupItem);
              groupChildren.push(groupItem);
            });
            existedGroups.push({
              id: field.id,
              name: field.labelName,
              isActive: true,
              description: '',
              symbol: null,
              items: groupChildren
            });
          } else {
            options.push({
              ...field,
              parent: true,
              tree: [field.id]
            });
          }
        });
        // console.log({ existedGroups });
        setItemGroups(existedGroups);
        itemGroupsRef.current = existedGroups;
        // console.log({ options });
        setSelectedOptions(options);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferences]);

  // Helper function to check if an item exists in nested menu settings
  const isItemInMenuSettings = (item: any, userMenuSettings: any) => {
    if (!userMenuSettings) return true;

    // Direct match at top level
    if (userMenuSettings[item.labelName]) {
      return true;
    }

    // Check in nested children
    for (const [, parentValue] of Object.entries(userMenuSettings)) {
      if (
        parentValue &&
        typeof parentValue === 'object' &&
        'children' in parentValue &&
        Array.isArray((parentValue as any).children)
      ) {
        // Check if item exists in any children array
        const foundInChildren = (parentValue as any).children.some((childGroup: any) => {
          return Object.keys(childGroup).some((childKey: string) => {
            const child = childGroup[childKey];
            return child && (child.labelName === item.labelName || child.id === item.id);
          });
        });

        if (foundInChildren) {
          return true;
        }
      }
    }

    return false;
  };

  useEffect(() => {
    const rootItems = type == 'left' ? allLeftMenuItems : transformHeaderItems(allTopMenuItems);
    const userMenuSettings = type == 'left' ? menuSettingsQuery?.data?.leftMenu : menuSettingsQuery?.data?.topMenu;
    console.log('rootItems:: ', rootItems, allTopMenuItems);
    console.log('userMenuSettings:: ', userMenuSettings);

    // Filter rootItems using the helper function
    const filteredRootItems = filter(rootItems, (item: any) => {
      return isItemInMenuSettings(item, userMenuSettings);
    });

    console.log('filteredRootItems:: ', filteredRootItems);

    const items: (ISidebarItem & { parent: Boolean; tree: string[] })[] = [];

    each(itemGroups, (group: any) => {
      items.push({
        id: group.name,
        tree: [group.name],
        href: '',
        parent: true,
        labelName: group.name
      });
    });

    each(filteredRootItems, (item: any) => {
      const foundGroup = find(itemGroups, (group: any) => !!find(group.items, (_item: any) => _item.id === item.id));
      const itemId = item.id || item.labelName;
      items.push({
        ...item,
        parent: !foundGroup,
        tree: foundGroup ? [foundGroup.name, itemId] : [itemId]
      });
    });

    console.log('final items:: ', items);
    setDragDropData(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemGroups, type, menuSettingsQuery]);

  const handleCreateGroup = (vals: any, selectedItems: any[]) => {
    setItemGroups((prev) => {
      const exited = find(prev, (group) => group.id === vals.id);
      let updatedGroups: ItemGroup[] = [];
      if (exited) {
        updatedGroups = map(prev, (group) =>
          group.id === exited.id ? { ...group, ...vals, items: selectedItems } : { ...group }
        );
      } else {
        updatedGroups = [{ ...vals, items: [...selectedItems], id: `${Math.random()}` }, ...prev];
      }
      itemGroupsRef.current = updatedGroups;
      return updatedGroups;
    });
  };

  const handleGroupAction = (group: any, action: 'edit' | 'delete') => {
    const foundGroup = find(itemGroupsRef.current, (g) => g.name === group.id);

    if (foundGroup) {
      if (action === 'edit') {
        setEditedGroup(foundGroup);
        setOpenGroupForm(true);
      } else if (action === 'delete') {
        const filtered = filter(itemGroupsRef.current, (g) => g.name !== foundGroup.name);
        itemGroupsRef.current = filtered;
        setItemGroups(filtered);
      }
    }
  };

  const handleSubmit = async () => {
    const customFields: any = {};
    const childFields: any[] = [];
    let sequence = 1;

    each(selectedOptions, (eachOption) => {
      const optionTree = eachOption.tree;
      if (optionTree.length == 1) {
        customFields[eachOption.id] = {
          id: eachOption.id,
          href: eachOption.href,
          sequence: sequence++,
          labelName: eachOption.labelName
        };
      } else {
        childFields.push(eachOption);
      }
    });

    if (!isEmpty(childFields)) {
      each(childFields, (child) => {
        const parentId = child.tree.filter((id: string) => id !== child.id);
        customFields[parentId] = {
          ...customFields[parentId],
          children: [
            ...(customFields[parentId]?.children || []),
            {
              id: child.id,
              href: child.href,
              sequence: sequence++,
              labelName: child.labelName
            }
          ]
        };
      });
    }

    const payload = {
      ...preferences,
      customFields: {
        ...preferences?.customFields,
        ...(type === 'left'
          ? { leftMenu: { ...preferences?.leftMenu, ...customFields } }
          : {
              topMenu: { ...preferences?.topMenu, ...customFields }
            })
      },
      id: preferences?.id,
      isActive: true,
      userId: preferences?.userId ?? getLocalStorage('email')
    };
    // console.log('payload:: ', payload);

    const response: any = await updateUserPreference(payload);
    dispatchResponseMessage({ response, entity: 'Settings' });
    onRefetch();
    onCancel();
  };

  const isParent = (params: any) => params?.data?.parent;

  function transformHeaderItems(items: any[]): ISidebarItem[] {
    const result: ISidebarItem[] = [];

    items.forEach((item) => {
      // Check if item is already in the correct ISidebarItem format (like your JSON data)
      // Only process as JSON if it has all required fields AND doesn't have React element properties
      if (
        item &&
        typeof item.id === 'string' &&
        typeof item.labelName === 'string' &&
        typeof item.href === 'string' &&
        !item.key &&
        !item.label
      ) {
        result.push({
          id: item.id,
          labelName: item.labelName,
          href: item.href
        });
        return;
      }

      // Handle React element format (original logic)
      if (item && React.isValidElement(item.label)) {
        const transformedItem: ISidebarItem = {
          id: item.key,
          labelName: typeof item.label === 'string' ? item.label : item.label.props.children,
          href: item.key
        };

        if (transformedItem.labelName || transformedItem.href) {
          result.push(transformedItem);
        }
      }

      // Handle nested children
      if (item.children && Array.isArray(item.children)) {
        result.push(...transformHeaderItems(item.children));
      }
    });

    console.log('transformHeaderItems:: ', result);
    return result;
  }

  const availableItems = differenceBy(
    type == 'left' ? allLeftMenuItems : transformHeaderItems(allTopMenuItems),
    [...selectedOptions, ...flatMap(itemGroups, (group) => group.items)],
    'id'
  );

  return (
    <>
      <GroupMenuFormModal
        open={openGroupForm}
        rowData={uniqBy(availableItems, 'id')}
        editedGroup={editedGroup}
        onCancel={() => {
          setOpenGroupForm(false);
          setEditedGroup(undefined);
        }}
        onSubmit={handleCreateGroup}
      />

      <Modal
        open={open}
        onOk={handleSubmit}
        title={generateModalTitle(['Profile', startCase(type) + ' Menu Selection'])}
        okText="Save"
        onCancel={onCancel}
      >
        <Title className="mb-2">Associated {startCase(type)} Menu</Title>
        <div style={{ height: 'calc(100vh - 230px)' }} className="[&_.ag-group-value]:w-full">
          <CommonDragDropGrids
            customBtn={{
              side: 'left',
              icon: <GroupOutlined />,
              onClick: () => setOpenGroupForm(true),
              disable: size(availableItems) < 2,
              label: 'Group'
            }}
            entityName="preference"
            dragDropData={dragDropData}
            selectedRows={selectedOptions}
            setSelectedRows={setSelectedOptions}
            uniqueFieldName="id"
            dropGridColumns={[]}
            sourceGridColumns={[]}
            enableRowDragCheck
            extraOptions={{
              components: {
                nameCellRenderer: (params: any) => {
                  const { data, node } = params;
                  return (
                    <Flex className="w-full justify-between">
                      {data.labelName}
                      {size((node as RowNode).childrenAfterGroup) > 0 && (
                        <Flex className="items-center gap-2">
                          <Button
                            type="text"
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleGroupAction(data, 'edit')}
                          />
                          <Button
                            type="text"
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={() => handleGroupAction(data, 'delete')}
                          />
                        </Flex>
                      )}
                    </Flex>
                  );
                }
              },
              autoGroupColumnDef: {
                cellRendererParams: (param: any) => {
                  return {
                    suppressCount: true,
                    innerRenderer: some(selectedOptions, (op) => op.id === param.data.id)
                      ? undefined
                      : 'nameCellRenderer'
                  };
                },
                checkboxSelection: isParent,
                headerCheckboxSelection: true,
                headerName: 'Menu Items',
                field: 'labelName',
                minWidth: 350,
                rowDrag: isParent
              },
              getDataPath: (data: any) => {
                return data?.tree;
              },
              treeData: true
            }}
          />
        </div>
      </Modal>
    </>
  );
};

export default AssociatedMenusModal;
