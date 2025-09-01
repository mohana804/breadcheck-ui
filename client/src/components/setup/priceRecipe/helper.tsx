import { each, flatMap, includes, isEmpty, startCase } from 'lodash';

import { Condition, ICondition, IGroup } from '@/types/setup';

export const emptyCondition = (): Condition => {
  return {
    type: 'condition',
    object: undefined,
    formula: undefined,
    combination: 'and'
  };
};

export const emptyGroup = (): IGroup => {
  return {
    type: 'group',
    combination: 'and',
    conditions: [emptyCondition()]
  };
};

export const generateConditionTitle = (condition: ICondition) => {
  const { object, field, operator, value } = condition;
  const obj = JSON.parse(JSON.stringify({ field, operator, value }));
  let str = '';
  if (object === 'attribute') {
    str = `Attribute[${obj.value?.key || ''}] contains '${obj.value?.value || ''}'`;
  } else {
    str =
      field == 'kvTags'
        ? `kvTags[${obj.value?.key || ''}] contains '${obj.value?.value || ''}'`
        : Object.values(obj)
            .map((value) => value)
            .join(' ');
  }
  return `${object ? `${startCase(object)}: ` : ''}${str || ''}`;
};

export const parseConditions = (condition: string): any[] => {
  if (!condition) return [];
  if (typeof condition !== 'string') return [];
  const result: any[] = [];

  const conditions = condition.split(/ && | \|\| /);
  const combinations = condition.match(/&&|\|\|/g) || [];
  const conditionList: (Condition | IGroup)[] = [];
  let groupStack: Condition[] = [];
  let inGroup = false;
  let lastCombination = 'IF';

  let openParenthesesCount = 0;
  let groupStartIndices: number[] = [];

  conditions.forEach((cond, index) => {
    if (cond) {
      const operation = cond.match(/(==|!=|>=|<=|>|<|contains)/)?.[0] || 'undefined';
      const [left, right] = cond.split(operation);
      let title = '',
        object = '';
      if (left.includes('kvTags[')) {
        title = 'kvTags';
        object = left.replace('(', '').trim();
      } else if (left.includes('[') && left.includes(']')) {
        const parts = left.replace('(', '').trim().split('[');
        title = parts[0].trim();
        object = parts[1].replace(/['\]]/g, '').trim();
      } else {
        const [titleVal, objectVal] = left
          .replace('(', '')
          .split('.')
          .map((str) => str.trim());
        title = titleVal;
        object = objectVal;
      }

      const value = right?.replace(/[')]/g, '');

      lastCombination =
        index === 0 || cond.trim().startsWith('(') ? 'IF' : combinations[index - 1] === '&&' ? 'AND' : 'OR';

      const conditionObj: Condition = {
        combination: lastCombination,
        object,
        operation,
        value,
        title,
        isGroup: inGroup
      };

      if (cond.includes('(')) {
        openParenthesesCount++;
        groupStartIndices.push(index - 1);
        inGroup = true;
        groupStack.push({ ...conditionObj, isGroup: true });
      } else if (cond.includes(')')) {
        openParenthesesCount--;
        groupStack.push(conditionObj);

        if (openParenthesesCount === 0) {
          if (groupStartIndices.length > 0) {
            const groupStartIndex = groupStartIndices.pop();
            if (groupStartIndex !== undefined) {
              conditionList.push({
                type: 'group',
                combination: combinations[groupStartIndex] === '&&' ? 'AND' : 'OR',
                conditions: [...groupStack]
              });
            }
          }
          groupStack = [];
        }
      } else if (inGroup) {
        groupStack.push(conditionObj);
      } else {
        conditionList.push({
          ...conditionObj,
          combination: conditionList.length === 0 ? 'IF' : combinations[index - 1] === '&&' ? 'AND' : 'OR'
        });
      }
    }
  });

  result.push(...conditionList);

  return result;
};

export const parseFormulaToString = (input: ICondition[]): string => {
  let result: string = '';

  if (isEmpty(input)) return '';

  input.forEach((condition, index) => {
    const object = condition.object;
    const formula = condition.formula;
    if (formula) {
      const [metadata, operator, value] = formula;

      if (typeof metadata === 'object' && typeof operator === 'object' && typeof value === 'string') {
        result = result + `${object}.${metadata.label} ${operator.label} '${value}'`;
      }
      if (index < input.length - 1) {
        result = result + ` ${input[0].combination === 'and' ? '&&' : '||'} `;
      }
    }
  });

  return result;
};

export const parseStringToFormula = (inputStr: string): ICondition[] => {
  if (isEmpty(inputStr)) return [];
  const conditions = inputStr.split(' ');
  const output: ICondition[] = [];
  let currentObject: string | null = null;
  let currentFormula: any[] = [];
  let combination: 'and' | 'or' = 'and';

  for (let condition of conditions) {
    if (condition === '&&' || condition === '||') {
      if (currentObject) {
        output.push({
          object: currentObject,
          formula: currentFormula,
          combination: condition === '&&' ? 'and' : 'or'
        });
      }
      currentFormula = [];
      combination = condition === '&&' ? 'and' : 'or';
    } else {
      if (condition.includes('.')) {
        [currentObject, condition] = condition.split('.');
        currentFormula.push({ label: condition });
      } else if (condition === '==' || condition === '!=') {
        currentFormula.push({ label: condition });
      } else {
        currentFormula.push(condition.replace(/'/g, ''));
      }
    }
  }

  if (currentObject) {
    output.push({
      object: currentObject,
      formula: currentFormula,
      combination: combination
    });
  }

  return output;
};

export const conditionToString = (conditions: any[], diffFormat: boolean = false): string => {
  if (isEmpty(conditions)) return '';

  let result: string = '';

  conditions.forEach((cond, index) => {
    if (cond) {
      const { object, field, operator, value, combination, type, conditions: nestedConditions } = cond;
      // const logicalOperator = combination === undefined || combination?.toLowerCase() === 'and' ? '&&' : '||';
      // console.log('🚀 ~ conditions.forEach ~ logicalOperator:', cond, logicalOperator);
      if (type === 'group') {
        const groupConditionsString = conditionToString(nestedConditions || []);
        if (groupConditionsString) {
          if (index > 0) {
            result += ` ${combination.toLowerCase() === 'and' ? '&&' : '||'} `;
          }
          result += `(${groupConditionsString})`;
        }
      } else if (object && value) {
        if (index > 0) {
          result += ` ${combination.toLowerCase() === 'and' ? '&&' : '||'} `;
        }
        if (field == 'kvTags' && typeof value === 'object' && 'key' in value) {
          const operatorSymbol = includes(value.key, "'") ? value.key : `'${value.key}'`;
          result += `${field}[${operatorSymbol}] contains '${value.value}'`;
        } else if (object === 'attribute') {
          const operatorSymbol = includes(value.key, "'") ? value.key : `'${value.key}'`;
          result += `attribute[${operatorSymbol}] contains '${value.value}'`;
        } else if (object == 'lineItem' && field == 'priceGroup') {
          result += `${field}: ['${value.trim()}']`;
        } else if (Array.isArray(value)) {
          const arrStr = `[${value.map((v: any) => `'${v}'`).join(', ')}]`;
          result += `${object}['${field}'] ${operator} ${arrStr}`;
        } else if (diffFormat) {
          result += `${object}['${field}'] ${operator} '${value.trim()}'`;
        } else {
          result += `${object}.${field} ${operator} '${value.trim()}'`;
        }
      }
    }
  });
  return result;
};
export const formatConditionForUser = (conditions: any[]): string => {
  if (!conditions || conditions.length === 0) return 'No conditions set';
  const technicalString = conditionToString(conditions, true);
  if (!technicalString) return 'No conditions set';

  // Convert technical syntax to user-friendly format
  return technicalString
    .replace(/\[['"]?([^\]'"]+)['"]?\]/g, '.$1') // ['field'] → field
    .replace(/['"]/g, '') // Remove quotes
    .replace(/==/g, '=') // == → =
    .replace(/!=/g, '≠') // != → ≠
    .replace(/>=/g, '≥') // >= → ≥
    .replace(/<=/g, '≤') // <= → ≤
    .replace(/&&/g, 'and') // && → &
    .replace(/\|\|/g, 'or') // || → |
    .replace(/contains/g, 'contains')
    .trim();
};

export const buySectionToString = (buyOptions: any[]) => {
  if (isEmpty(buyOptions)) return [];
  const rootConditions: any[] = [];
  each(buyOptions, (eachSection) => {
    const conditions: any[] = [];

    each(eachSection?.conditions, (eachCond) => {
      const expression = `productLine.${eachCond.field} == '${eachCond.value}'`;
      conditions.push({ expression, quantity: eachCond.quantity });
    });
    rootConditions.push({ conditions, operator: eachSection?.conditions[0]?.combination?.toUpperCase() || 'OR' });
  });
  return rootConditions;
};
export function expressionToCondition(condition: string) {
  const [left, right] = condition.split('==');
  // eslint-disable-next-line no-unused-vars
  const [_, field] = left.split('.');

  return { field: field?.trim(), value: right?.replaceAll("'", '').trim() };
}

export const stringToCondition = (string: string) => {
  const conditionTree = parseConditions(string);
  const result = flatMap(conditionTree, (parent) => {
    if ('conditions' in parent) {
      return {
        type: 'group',
        combination: parent.combination,
        conditions: parent.conditions.map(formatCondition)
      };
    } else {
      return [formatCondition(parent)];
    }
  });
  return result;
};

const formatCondition = (condition: Condition | IGroup): any => {
  if ('conditions' in condition) {
    return {
      type: 'group',
      combination: condition.combination,
      conditions: condition.conditions.map(formatCondition)
    };
  } else {
    return {
      combination: condition.combination,
      object: condition.title == 'kvTags' ? 'productLine' : condition.title,
      field: condition.title === 'attribute' ? undefined : condition.title == 'kvTags' ? 'kvTags' : condition.object,
      operator: condition.title === 'attribute' ? undefined : condition.operation,
      value: ['kvTags', 'attribute'].includes(condition.title as string)
        ? {
            key: (condition.title == 'kvTags' ? condition.object?.match(/\[(.*?)\]/)?.[1] : condition.object) || '',
            value: condition.value?.trim()
          }
        : condition.value?.trim(),
      isGroup: condition.isGroup
    };
  }
};

export const groupConditionsByTitle = (conditions: any[]): any[] => {
  const groupedConditions: { [key: string]: any[] } = {};

  conditions?.forEach((cond) => {
    const { title, type, combination, object, operator, field, value, conditions: nestedConditions } = cond;

    if (type && nestedConditions) {
      const uniqueTitles = Array.from(
        new Set(nestedConditions.map((nestedCond: any) => nestedCond.title ?? nestedCond.object))
      );
      const groupKey = `${startCase(type)}: ${uniqueTitles.join(', ')}`;

      if (groupedConditions[groupKey]) {
        groupedConditions[groupKey].push(...nestedConditions);
      } else {
        groupedConditions[groupKey] = [...nestedConditions];
      }
    } else {
      if (groupedConditions[title ?? startCase(object)]) {
        groupedConditions[title ?? startCase(object)].push({ combination, object, operator, value, field });
      } else {
        groupedConditions[title ?? startCase(object)] = [{ combination, object, operator, value, field }];
      }
    }
  });

  const result: any[] = [];
  for (const [title, conditions] of Object.entries(groupedConditions)) {
    result.push({ title, children: conditions });
  }

  return result;
};

export function parseRelativeDate(expression: string | null | undefined) {
  if (!expression) {
    return null;
  }
  const match = expression.match(/(\w+)\s*(>=|<=|>|<|==|\+|-)\s*(\d+)/);
  if (match) {
    const [, relativeDate, operator, days] = match;
    return {
      relativeDate,
      operator,
      days: parseInt(days, 10)
    };
  }
  return null;
}
