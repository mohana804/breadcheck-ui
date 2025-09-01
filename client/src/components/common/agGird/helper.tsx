import { GridApi } from 'ag-grid-community';
import { IRowNode } from 'ag-grid-community';
import { each, map, uniqBy } from 'lodash';

export const getAggridSelectedParentAndChildren = (api: GridApi) => {
  const selectedNodes = api.getSelectedNodes();
  const selectedLeaves: IRowNode[] = [];
  each(selectedNodes, (node) => {
    selectedLeaves.push(node);
    if (node.childrenAfterGroup) {
      each(node.childrenAfterGroup, (leaf) => {
        selectedLeaves.push(leaf);
      });
    }
  });
  const selectedRowData = map(uniqBy(selectedLeaves, 'id'), (leaf) => leaf.data);
  return selectedRowData;
};

export const getAggridUniqueDataFromSource = (originalData: any[], removalData: any[], uniqueFieldName: string) => {
  const newData: any[] = [];

  originalData.forEach((item) => {
    let temp = null;
    if (item?.tree?.length) {
      temp = removalData.some((i) => item?.tree.includes(i[uniqueFieldName]));
    } else {
      temp = removalData.some((i) => i[uniqueFieldName] === item[uniqueFieldName]);
    }
    if (!temp) newData.push(item);
  });
  return newData;
};
