import { camelCase, find, flatMap, map, startCase } from 'lodash';

export const mapSelectionValue = (selectionMap: any, selectValue: string) => {
  const allItems: any[] = flatMap(selectionMap);
  const foundItem: any = find(allItems, (each) => each?.selectValue === selectValue);
  // console.log("foundItem:: ", selectValue, " -- ", foundItem);
  // return foundItem?.displayName || capitalize(selectValue?.replaceAll("_", " "));
  return foundItem?.displayName || startCase(selectValue) || '--';
};

export const mapSelectionValueBySelectId = (selectionMap: any, selectId: string) => {
  const allItems: any[] = flatMap(selectionMap);
  const foundItem: any = find(allItems, (each) => each?.selectId === selectId);
  // console.log("foundItem:: ", selectValue, " -- ", foundItem);
  return foundItem?.displayName || startCase(selectId);
};

export const mapSelectionObjs = () => {
  const items = ['Testing', 'Fixed-Price', 'Consulting', 'Milestone-Based', 'Time and Materials (T&M)'];
  const mapped = map(items, (eachItem: string) => {
    const camel = camelCase(eachItem);
    return {
      active: true,
      displayName: eachItem,
      objectName: 'contract_sub_type_sow',
      selectId: `contract_sub_type_sow_${camel}`,
      selectValue: camel
    };
  });
  console.log(mapped);
};
