import { InfoCircleOutlined } from '@ant-design/icons';
import { Flex, Popover } from 'antd';
import { map, startCase } from 'lodash';

import { THEME } from '@/theme';
import { GraphNodeData } from '@/types/graph';

import { Text } from '../custom/Typography';

export const mapAccountHierarchy = (accountsHierarchy: any) => {
  const transform = (account: any, level: number = 1) => {
    // Create the base object with name and accountNumber
    const transformedAccount: GraphNodeData = {
      name: account.name,
      attributes: { subName: account.accountNumber, level, entity: 'account' },
      children: []
    };

    const currentChildren: GraphNodeData[] = [];

    if (account.catalogs && Array.isArray(account.catalogs) && account.catalogs.length > 0) {
      const catalogNodes = account.catalogs.map((catalog: any) => ({
        name: catalog.name,
        attributes: { subName: 'Catalog', level: level + 2, entity: 'catalog' },
        children: []
      }));

      const catalogsParentNode: GraphNodeData = {
        name: 'Catalogs',
        attributes: { subName: `${account.catalogs.length} items`, level: level + 1, entity: 'catalogs' },
        children: catalogNodes
      };
      currentChildren.push(catalogsParentNode);
    }
    // Recursively transform child accounts if they exist
    if (account.child && Array.isArray(account.child)) {
      const childAccountNodes = account.child.map((c: any) => transform(c, level + 1));
      currentChildren.push(...childAccountNodes);
    }

    transformedAccount.children = currentChildren;

    return transformedAccount;
  };

  return transform(accountsHierarchy, 1);
};

export const mapAccount360 = (account360: any, theme: THEME) => {
  const contractInfoFields = ['status', 'quoteName', 'opportunityName'];
  const contractDateFields = ['contractStartDate', 'contractEndDate'];

  const treeData: GraphNodeData = {
    name: account360.name,
    attributes: { subName: account360.accountNumber, level: 1, entity: 'account' },
    children: [
      {
        name: 'Contracts',
        attributes: { level: 2, entity: 'contracts' },
        children: map(account360['contracts']['Usage-Based Contracts'], (c) => ({
          name: c.name,
          attributes: { level: 3, entity: 'contracts' },
          content: (
            <div className="absolute -top-6 right-0">
              <Popover
                content={
                  <Flex vertical>
                    {map(contractInfoFields, (field) => (
                      <Text level={2}>
                        <span className="mr-2">{startCase(field)}:</span>
                        <b>{c[field]}</b>
                      </Text>
                    ))}
                    {map(contractDateFields, (field) => (
                      <Text level={2}>
                        <span className="mr-2">{startCase(field)}:</span>
                        <b>{new Date(c[field]).toLocaleDateString()}</b>
                      </Text>
                    ))}
                  </Flex>
                }
                placement="right"
              >
                <InfoCircleOutlined
                  style={{ fontSize: 20 }}
                  className={theme == THEME.DARK ? 'text-primary-dark' : ''}
                />
              </Popover>
            </div>
          )
        }))
      },
      {
        name: 'Opportunities',
        attributes: { level: 2, entity: 'opportunities' },
        children: map(account360['opportunities'], (c) => ({
          name: c.name,
          attributes: { level: 3, entity: 'opportunities' }
        }))
      },
      {
        name: 'Catalogs',
        attributes: { level: 2, entity: 'catalogs' },
        children: map(account360['catalogs'], (c) => ({
          name: c.name,
          attributes: { level: 3, entity: 'catalogs' }
        }))
      }
    ]
  };

  return treeData;
};
