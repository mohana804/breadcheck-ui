// import React, { useRef, useState } from 'react';

// import { DeleteOutlined, PlusCircleOutlined } from '@ant-design/icons';
// import { Button, Flex, Form, FormInstance, theme } from 'antd';
// import { filter, map } from 'lodash';
// import { DndProvider } from 'react-dnd';
// import { HTML5Backend } from 'react-dnd-html5-backend';
// import { Edge, Node } from 'reactflow';

// import DraggableCard from '@/components/common/DraggaleCard';
// import FormItemsRenderer from '@/components/common/form/FormItemsRenderer';
// import ConditionFlow, { ConditionFlowRef } from '@/components/common/reactFlow/conditionFlow/ConditionFlow';
// import { AddConditionClickHandler } from '@/components/common/reactFlow/conditionFlow/type';
// import { Text, Title } from '@/components/custom/Typography';
// import { FieldDataTypes } from '@/constants/app';
// import { SelectionNames } from '@/constants/selection';
// import { useGetSelectOptionsQuery } from '@/redux/actions';

// import ConditionModal from './ConditionModal';
// import { getOperatorByPricingSetting } from './helper';

// type Props = {
//   fieldName: string | number;
//   criteriaName: string;
//   infoForm: FormInstance;
//   priceProfileType: string;
// };

// const ProfileMethod: React.FC<Props> = (props) => {
//   const { fieldName, criteriaName, infoForm, priceProfileType } = props;
//   const conditionFlowRef = useRef<ConditionFlowRef>(null);

//   const { token } = theme.useToken();

//   const currentPriceSetting = Form.useWatch([criteriaName, fieldName, 'pricingSetting'], infoForm);
//   const priceProfileRecipes = Form.useWatch([criteriaName, fieldName, 'priceProfileRecipes'], infoForm);

//   // const [allFields, setAllFields] = useState<IMetadata[]>([]);
//   const [openConditionModal, setOpenConditionModal] = useState(false);
//   const [currentNodeState, setCurrentNodeState] = useState<{
//     node: Node;
//     sourceNode: Node;
//     edge: Edge;
//   }>();

//   const selectOptionsQuery = useGetSelectOptionsQuery({});

//   // const metadata = useFormulaMetadata({ type: watched?.[fieldName]?.object });

//   // useEffect(() => {
//   //   const metadata = getPriceProfileCriteriaMetaData({
//   //     selectionMap: selectOptionsQuery.data,
//   //     priceProfileType,
//   //     pricingSetting: currentPriceSetting
//   //   })
//   //     .filter((f) => f.isEditable)
//   //     .map((f) => ({
//   //       ...f,
//   //       name: [fieldName].concat(isArray(f.name) ? f.name : [f.name])
//   //     }));
//   //   setAllFields(metadata);
//   // }, [fieldName, priceProfileType, criteriaName, selectOptionsQuery, currentPriceSetting]);

//   const handleAddConditionClick: AddConditionClickHandler = (params) => {
//     setCurrentNodeState(params);
//     setOpenConditionModal(true);
//     // const { node, sourceNode, edge } = params;
//     // conditionFlowRef.current?.onAddCondition({
//     //   condition: { data: {}, if: 'Im rich', then: 'No need to work anymore :)' },
//     //   sourceNode,
//     //   edge,
//     //   node
//     // });
//   };

//   const handleCloseConditionModal = () => setOpenConditionModal(false);
//   const handleAddCondition = (vals: { pricingSetting: string; pliValue?: string }) => {
//     if (currentNodeState) {
//       console.log(vals);

//       const { operator, value } = getOperatorByPricingSetting(vals.pricingSetting);
//       conditionFlowRef.current?.onAddCondition({
//         condition: {
//           data: {},
//           if: (
//             <Text level={2}>
//               {operator && value && (
//                 <Flex gap={4}>
//                   <span>
//                     {vals.pricingSetting}
//                     {vals.pliValue ? `.${vals.pliValue}` : ''}
//                   </span>
//                   <span style={{ color: token.orange6 }}>{operator}</span>
//                   <span style={{ color: token.colorPrimary }}>{value}</span>
//                 </Flex>
//               )}
//             </Text>
//           ),
//           then: (
//             <Text level={2}>
//               Use {vals.pricingSetting}
//               {vals.pliValue ? `.${vals.pliValue}` : ''}
//             </Text>
//           ),
//           false:
//             vals.pricingSetting == 'PLI' && vals.pliValue !== 'listPrice' ? (
//               <Text level={2}>Use Previous Price Point</Text>
//             ) : undefined
//         },
//         ...currentNodeState
//       });
//       handleCloseConditionModal();
//     }
//   };

//   return (
//     <>
//       {/* <FormItemsRenderer fields={allFields} rowGutter={8} /> */}
//       <div className="w-full h-[400px] mt-3 relative rounded-lg overflow-hidden">
//         {openConditionModal && (
//           <ConditionModal
//             priceProfileType={priceProfileType}
//             onCancel={handleCloseConditionModal}
//             onAdd={handleAddCondition}
//           />
//         )}
//         <ConditionFlow ref={conditionFlowRef} onAddConditionClick={handleAddConditionClick} />
//       </div>
//       {currentPriceSetting === 'price_recipe' && (
//         <div className="mt-3">
//           <Title className="mb-2">Price Recipe Configuration</Title>
//           <DndProvider backend={HTML5Backend}>
//             <Form.List name={[fieldName, 'priceProfileRecipes']}>
//               {(fields, { add, remove, move }) => {
//                 return (
//                   <>
//                     {map(fields, (field, index) => (
//                       <div className="mb-3" key={field.key}>
//                         <DraggableCard index={index} id={field.name} onMove={(from, to) => move(from, to)}>
//                           <Flex
//                             className="gap-2 items-center rounded-lg p-2"
//                             style={{ border: `1px solid ${token.colorBorder}` }}
//                           >
//                             <div className="flex-1">
//                               <FormItemsRenderer
//                                 fields={[
//                                   {
//                                     name: [field.name, 'category'],
//                                     type: FieldDataTypes.picklist,
//                                     isEditable: true,
//                                     isViewable: true,
//                                     label: 'Category',
//                                     options: selectOptionsQuery.data?.[SelectionNames.Setup.PriceRecipe.category],
//                                     optionsKeyField: 'selectValue',
//                                     optionsNameField: 'displayName',
//                                     span: 12
//                                   },
//                                   {
//                                     name: [field.name, 'priceType'],
//                                     type: FieldDataTypes.picklist,
//                                     isEditable: true,
//                                     isViewable: true,
//                                     options: filter(
//                                       selectOptionsQuery.data?.[SelectionNames.Setup.PriceRecipe.category_type],
//                                       (item: any) =>
//                                         item?.selectId?.startsWith(priceProfileRecipes?.[index]?.priceSetting + '_')
//                                     ),
//                                     optionsKeyField: 'selectValue',
//                                     optionsNameField: 'displayName',
//                                     span: 12
//                                   }
//                                 ]}
//                               />
//                             </div>
//                             <Button
//                               icon={<DeleteOutlined />}
//                               onClick={() => remove(field.name)}
//                               className="translate-y-[10px]"
//                             />
//                           </Flex>
//                         </DraggableCard>
//                       </div>
//                     ))}
//                     <Button icon={<PlusCircleOutlined />} type="primary" onClick={() => add()}>
//                       Add
//                     </Button>
//                   </>
//                 );
//               }}
//             </Form.List>
//           </DndProvider>
//         </div>
//       )}
//     </>
//   );
// };

// export default ProfileMethod;
