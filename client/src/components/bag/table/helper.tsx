import { each, map, omit } from 'lodash';

export const formatSGLevel1TableRowData = (pricePointSummary: any) => {
  const rowDataObject: Record<string, Record<string, any>> = {};
  const totalRowData: Record<string, any> = {};
  each(pricePointSummary, (countries, phaseName: string) => {
    const totalObject: Record<string, any> = {};
    each(countries, (items, countryName: string) => {
      each(items, (itemData, itemName: string) => {
        if (rowDataObject[itemName]) {
          if (rowDataObject[itemName][phaseName]) {
            rowDataObject[itemName][phaseName][countryName] = itemData;
          } else {
            rowDataObject[itemName][phaseName] = { [countryName]: itemData };
          }
        } else {
          rowDataObject[itemName] = { [phaseName]: { [countryName]: itemData } };
        }
        each(Object.keys(itemData), (key) => {
          if (typeof itemData[key] == 'number') {
            totalObject[countryName] = totalObject[countryName] || {};
            totalObject[countryName][key] = (totalObject[countryName][key] || 0) + (itemData[key] || 0);
          }
        });
      });
      totalRowData[phaseName] = { ...totalRowData[phaseName], ...totalObject };
    });
  });
  const formatRowData = map(rowDataObject, (itemPhases, itemName) => ({ name: itemName, phases: itemPhases }));

  return { formatRowData, totalRowData };
};

const flatNestedFields = (
  data: any,
  rowDataObject: Record<string, any>,
  phaseName: string,
  countryName: string,
  parentNames: string[],
  groupfieldNames: string[],
  fieldIdx = 0
) => {
  each(data, (val, key) => {
    if (typeof val !== 'number') {
      // rowDataObject[groupfieldNames[fieldIdx]] = rowDataObject[groupfieldNames[fieldIdx]]?.includes(key)
      //   ? rowDataObject[groupfieldNames[fieldIdx]]
      //   : [...(rowDataObject[groupfieldNames[fieldIdx]] ?? []), key];

      const finalKey = [...parentNames, key].join('_');
      rowDataObject[finalKey] = {
        ...rowDataObject[finalKey],
        name: key,
        fieldName: groupfieldNames[fieldIdx],
        parents: parentNames,
        phases: {
          ...rowDataObject[finalKey]?.phases,
          [phaseName]: { ...rowDataObject[finalKey]?.phases?.[phaseName], [countryName]: omit(data[key], key) }
        }
      };

      if (data[key][key])
        flatNestedFields(
          data[key][key],
          rowDataObject,
          phaseName,
          countryName,
          [...parentNames, key],
          groupfieldNames,
          fieldIdx + 1
        );
    }
  });
};

// eslint-disable-next-line no-unused-vars
const processRowData = (rowDataObject: any, fieldNames: any, tree: any, rowData: any) => {
  const firstFieldName = fieldNames[0];
  const remainFieldNames = fieldNames.slice(1);

  // Iterate over the elements in the first field
  each(rowDataObject[firstFieldName], (fieldName: any) => {
    tree.push(fieldName); // Add current fieldName to tree

    if (remainFieldNames.length > 0) {
      each(remainFieldNames, (field: any) => {
        const currentFieldValue = rowDataObject[field];

        // If the current field contains more than one element, we recurse
        if (Array.isArray(currentFieldValue) && currentFieldValue.length > 1) {
          each(currentFieldValue, (nestedFieldValue) => {
            // Recurse with the nested field
            processRowData(rowDataObject, remainFieldNames, [...tree, nestedFieldValue], rowData);
          });
        } else {
          // For a single value in the field
          tree.push(...(currentFieldValue || []));
          rowData.push({ ...rowDataObject[fieldName + '-' + fieldName], tree });
          rowData.push({ ...rowDataObject[rowDataObject[field] + '-' + fieldName], tree });
        }
      });
    } else {
      const currentFieldValue = rowDataObject[firstFieldName];

      tree.push(...(currentFieldValue || []));
      rowData.push({ ...rowDataObject[fieldName + '-' + fieldName], tree });
      rowData.push({ ...rowDataObject[rowDataObject[firstFieldName] + '-' + fieldName], tree });
    }

    tree = []; // Reset tree for the next iteration
  });

  return rowData;
};

export const formatSGLevel2TableRowData = (pricePoint: any, groupfieldNames: string[]) => {
  const rowDataObject: Record<string, any> = {};
  each(pricePoint, (countries, phaseName: string) => {
    each(countries, (items, countryName: string) => {
      each(items, (value, itemName) => {
        flatNestedFields({ [itemName]: value }, rowDataObject, phaseName, countryName, [], groupfieldNames);
      });
    });
  });

  const rowData = map(rowDataObject, (row) => ({ ...row, tree: [...row.parents, row.name] }));

  // console.log({ rowDataObject, rowData });
  // processRowData(rowDataObject, fieldNames, tree, rowData);

  return rowData;
};
