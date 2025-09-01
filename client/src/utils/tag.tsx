import { Tag } from 'antd';
import { compact } from 'lodash';
import each from 'lodash-es/each';
import filter from 'lodash-es/filter';
import isEmpty from 'lodash-es/isEmpty';
// import join from 'lodash-es/join';
import map from 'lodash-es/map';
import split from 'lodash-es/split';

export const splitTags = (tags: any, tagsForDetail: boolean = false) => {
  if (tags?.length > 0) {
    return tags?.includes(',') ? split(tags, ',') : [tags];
  }
  return tagsForDetail ? '-' : [];
};

export const splitTagObjects = (tags: any[]) => {
  if (!isEmpty(tags)) {
    const names = map(tags, (each) => <Tag>{each?.name || each}</Tag>);
    return isEmpty(names) ? '-' : names;
  }
  return '-';
};

export const splitKvTagObjects = (tags: any[]) => {
  if (!isEmpty(tags)) {
    const names = compact(
      map(tags, (each) => {
        if (each?.id && !isEmpty(each?.values)) {
          return <Tag>{`${each?.name} - ${each?.values?.join(', ')}` || each}</Tag>;
        }
      })
    );
    return isEmpty(names) ? '-' : names;
  }
  return '-';
};

export const mapFormTags = (allTags: any[], formTags: any[]) => {
  const tags: any[] = [];
  each(formTags, (eachFormTag) => {
    const existingTags = filter(allTags, (each) => eachFormTag === each.id || eachFormTag === each.name);
    // console.log("existingTags:: ", existingTags);
    if (isEmpty(existingTags)) {
      tags.push({ name: eachFormTag });
    } else {
      tags.push(existingTags[0]);
    }
  });
  return tags;
};

export const mapKvTags = (allTags: any[], groupKvTags: any) => {
  // return formTags.customKey
  //   ?.map((key: string) => {
  //     const item = allTags.find((item) => item.id === key);
  //     return {
  //       id: item ? item.id : null,
  //       name: item ? item.name : null,
  //       values: item ? item.values.filter((value: any) => formTags?.customValues.includes(value)) : formTags.customValues
  //     };
  //   })
  //   .filter((tag: any) => tag.name);

  return map(groupKvTags, (formTags) => {
    return map(formTags?.customKey, (key) => {
      const item = allTags.find((item) => item.id === key);
      // const existingValues = item ? item.values.filter((value: any) => formTags?.customValues.includes(value)) : [];
      // const newValues = item ? formTags.customValues : [];
      if (item) {
        return {
          id: item.id,
          name: item.name,
          values: formTags.customValues || []
          // values: [...existingValues, ...newValues]
        };
      } else
        return {
          name: key,
          values: formTags.customValues || []
        };
    });
  }).flat();
};

export const mapToFormKvTags = (data: any) => {
  if (data && !isEmpty(data))
    return compact(
      data.map((i: any) => {
        if (i?.id && !isEmpty(i?.values)) {
          return {
            customKey: [i.id],
            customValues: i.values
          };
        }
      })
    );
  else return [{ customKey: [], customValues: [] }];
};

export const isKvTagsEmpty = (input: any) => {
  if (!input || !Array.isArray(input) || isEmpty(input)) return true;

  const [item] = input;
  return (
    Array.isArray(item?.customKey) &&
    Array.isArray(item?.customValues) &&
    isEmpty(item?.customKey) &&
    isEmpty(item?.customValues)
  );
};
