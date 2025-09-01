import React, { useEffect, useRef, useState } from 'react';

import { CheckOutlined, CloseOutlined, InfoOutlined, PlusOutlined } from '@ant-design/icons';
import { GridApi, RowDragEndEvent } from 'ag-grid-community';
import { Button, Empty, Flex } from 'antd';
import { each, find, isEmpty, keys, map, uniqBy } from 'lodash';
import styled from 'styled-components';

import CollapseBox from '@/components/common/form/CollapseBox';
import Loading from '@/components/common/loading/Loading';
import { getPriceRecipeMetadata } from '@/components/common/metadata/setup';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import StepButtons from '@/components/common/StepButtons';
import { mapTableColumns } from '@/components/common/table/tableHelper';
import { SearchBox } from '@/components/custom/Input';
import { StyledGrid } from '@/components/custom/Table';
import { Text } from '@/components/custom/Typography';
import PriceRecipeModalForm from '@/components/setup/priceRecipe/PriceRecipeForm';
import { ApiPathNames, EntityNames } from '@/constants/entity';
import { dispatchResponseMessage } from '@/helpers/common/api';
import {
  useCloneSetupObjectMutation,
  useGetMetabenchObjByNameQuery,
  useGetPricingEngineApiQuery,
  useGetRecipesStateByQuoteIdQuery,
  useGetSelectOptionsQuery,
  useGetSetupObjectQuery,
  useUpsertCpqObjectMutation
} from '@/redux/actions';
import { IMDTimeLocationAssociation } from '@/types/cpq/multiDimension';
import { Mode } from '@/types/modal';

import { CommonStepProps } from './MDQSteps';

type Props = CommonStepProps & {
  quoteId?: string;
  productConfigId?: string;
  timeLocationAssocs?: IMDTimeLocationAssociation[];
};

const RecipeTableContainer = styled.div`
  .ag-theme-custom {
    height: auto;
    width: 100%;
  }

  .ag-row {
    cursor: move;
  }

  .ag-row:hover {
    background-color: #fafafa;
  }
`;

const groupBy = (arr: any[], key: string): Record<string, any[]> =>
  arr.reduce((acc: Record<string, any[]>, item: any) => {
    const group = item?.[key] || 'Unknown';
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});

const PriceRecipeStep: React.FC<Props> = ({ quoteId, productConfigId, onCancel, onNextStep, onBackStep }) => {
  const [mode, setMode] = useState<Mode>();
  const [editedRecipe, setEditedRecipe] = useState(null);
  const [confirmModalState, setConfirmModalState] = useState<{ type: string; recipe: any }>();
  const [allRecipes, setAllRecipes] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [groupedRecipes, setGroupedRecipes] = useState<Record<string, any[]>>({});

  const gridApiRefs = useRef<Record<string, GridApi>>({});

  const recipesStateQuery = useGetRecipesStateByQuoteIdQuery(quoteId, { skip: !quoteId });
  const entityDefQuery = useGetMetabenchObjByNameQuery({
    name: EntityNames.Setup.priceRecipe,
    pathName: ApiPathNames.Metabench.entity_definition
  });
  const allTxRecipesQuery = useGetSetupObjectQuery({
    pathName: `${ApiPathNames.Setup.priceRecipe_transaction}${quoteId}`
  });
  const allAppliedRecipessQuery = useGetPricingEngineApiQuery({
    pathName: `${ApiPathNames.Pricing.recipes_applied}${productConfigId}`
  });
  const selectOptionsQuery = useGetSelectOptionsQuery({});

  const [cloneRecipe] = useCloneSetupObjectMutation();
  const [upsertQuoteRecipeState, { isLoading: upsertingRecipeState }] = useUpsertCpqObjectMutation();

  useEffect(() => {
    allTxRecipesQuery?.refetch();
    allAppliedRecipessQuery?.refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (allTxRecipesQuery.data || allAppliedRecipessQuery.data || recipesStateQuery.data) {
      const unique = uniqBy(
        [
          ...(Array.isArray(allTxRecipesQuery.data) ? allTxRecipesQuery.data : []),
          ...(Array.isArray(allAppliedRecipessQuery.data) ? allAppliedRecipessQuery.data : [])
        ],
        'id'
      );
      const recipes = unique.map((r) => {
        const recipe = find(recipesStateQuery.data, (i) => i.recipeId === r.id);
        return {
          ...r,
          disableRecipeId: recipe?.id,
          isEnabled: !recipe || recipe.isEnabled,
          hideRowActions: r?.scope === 'organization',
          executionSequence: recipe?.executionSequence || 0
        };
      });
      setAllRecipes(recipes);

      // Group recipes and sort by executionSequence within each group
      const grouped = groupBy(recipes, 'calculatedOn');
      const sortedGrouped = Object.entries(grouped).reduce(
        (acc, [group, groupRecipes]) => {
          // Sort by current executionSequence first
          const sortedRecipes = groupRecipes.sort((a, b) => {
            const seqA = a.executionSequence || 0;
            const seqB = b.executionSequence || 0;
            return seqA - seqB;
          });

          acc[group] = sortedRecipes.map((recipe, index) => ({
            ...recipe,
            executionSequence: index + 1
          }));
          return acc;
        },
        {} as Record<string, any[]>
      );
      setGroupedRecipes(sortedGrouped);
    }
  }, [allTxRecipesQuery, allAppliedRecipessQuery, recipesStateQuery]);

  const filteredGroups = Object.entries(groupedRecipes).reduce((acc: Record<string, any[]>, [group, recipes]) => {
    const filtered = (recipes as any[]).filter((r: any) => r.name.toLowerCase().includes(search.toLowerCase()));
    if (filtered.length) acc[group] = filtered;
    return acc;
  }, {});

  const priceRecipeFieldMetas = getPriceRecipeMetadata({
    entityDef: entityDefQuery?.data,
    selectionMap: selectOptionsQuery.data
  }).filter((f: any) => f.isViewable && !f.hide && f.name !== 'calculatedOn');

  const handleNext = async () => {
    const recipeGrpsKeys = keys(gridApiRefs.current);
    // const updatedSequences: Record<string, any[]> = {};

    const allRecipesWithUpdSeqAcrossGrps: any[] = [];
    each(recipeGrpsKeys, (groupKey) => {
      const gridApi = gridApiRefs.current[groupKey];
      if (gridApi) {
        const rowData: any[] = [];
        gridApi.forEachNode((node) => {
          if (node.data) rowData.push(node.data);
        });
        allRecipesWithUpdSeqAcrossGrps.push(
          ...rowData.map((recipe, idx) => ({
            ...recipe,
            executionSequence: idx + 1
          }))
        );
        // updatedSequences[groupKey] = rowData.map((recipe, idx) => ({
        //   ...recipe,
        //   executionSequence: idx + 1
        // }));
      }
    });

    const payload = map(allRecipesWithUpdSeqAcrossGrps, (recipe) => ({
      quoteId,
      id: recipe.disableRecipeId,
      recipeId: recipe.id,
      executionSequence: recipe.executionSequence,
      isEnabled: isEmpty(recipe.disableRecipeId) ? true : recipe.isEnabled
    }));
    // console.log({payload});
    const response: any = await upsertQuoteRecipeState({
      pathName: ApiPathNames.Cpq.disabled_quote_recipes,
      payload
    });
    // console.log('Updated Sequences:', updatedSequences);
    const isSuccess = dispatchResponseMessage({
      entity: 'Update Price Recipes',
      response
    });
    if (isSuccess) {
      recipesStateQuery.refetch();
      handleCloseConfirmModal();
      onNextStep();
    }
  };

  const handleRefetch = () => {
    allTxRecipesQuery.refetch();
    allAppliedRecipessQuery.refetch();
  };

  const onRecipeEditClick = (id: string) => {
    const found = find(allRecipes, (e) => e?.id === id);
    setEditedRecipe(found);
    setMode(Mode.Edit);
  };

  const handleRowDragEnd = (group: string) => (event: RowDragEndEvent) => {
    const movedNode = event.node;
    const newIndex = movedNode.childIndex;
    const oldIndex = movedNode.rowIndex;

    if (newIndex !== null && oldIndex !== null && newIndex !== oldIndex) {
      const updatedRecipes = [...(groupedRecipes[group] || [])];
      const [moved] = updatedRecipes.splice(oldIndex, 1);
      updatedRecipes.splice(newIndex, 0, moved);

      // Update executionSequence for all recipes in the group based on new positions
      const updatedRecipesWithSequence = updatedRecipes.map((recipe, index) => ({
        ...recipe,
        executionSequence: index + 1
      }));

      setGroupedRecipes((prev) => ({
        ...prev,
        [group]: updatedRecipesWithSequence
      }));
    }
  };

  const handleOpenConfirmModal = (id: string, type: string) => {
    const found = find(allRecipes, (item) => item?.id === id);
    const recipeState = find(recipesStateQuery.data, (i) => i.recipeId === id);
    if (found) {
      setConfirmModalState({ type, recipe: { ...found, isEnabled: type == 'Enable', recipeState } });
    }
  };

  const handleCloneSubmit = async () => {
    const response: any = await cloneRecipe({
      model: confirmModalState?.recipe?.model,
      pathName: `${ApiPathNames.Setup.priceRecipe_clone}${confirmModalState?.recipe?.id}`
    });
    const isSuccess = dispatchResponseMessage({
      entity: 'Clone Price Recipe',
      response,
      successMessage: (
        <>
          Recipe <b>{confirmModalState?.recipe?.name}</b> has been cloned successfully.
        </>
      ),
      errorMessage: (
        <>
          Clone Recipe <b>{confirmModalState?.recipe?.name}</b> failed.
        </>
      )
    });
    if (isSuccess) {
      handleRefetch();
      setEditedRecipe({
        ...response.data,
        name: `Clone_${response.data?.name}`,
        displayName: `Clone_${response.data?.name}`
      });
      setMode(Mode.Edit);
    }
    handleCloseConfirmModal();
  };

  const handleEnableDisableRecipe = async () => {
    const payload = [
      {
        ...confirmModalState?.recipe.recipeState,
        quoteId,
        recipeId: confirmModalState?.recipe.id,
        isEnabled: confirmModalState?.recipe.isEnabled
      }
    ];
    await upsertQuoteRecipeState({ pathName: ApiPathNames.Cpq.disabled_quote_recipes, payload });
    recipesStateQuery.refetch();
    handleRefetch();
    handleCloseConfirmModal();
  };

  const handleConfirm = () => {
    if (confirmModalState) {
      if (confirmModalState.type == 'Clone') handleCloneSubmit();
      else handleEnableDisableRecipe();
    }
  };

  const handleCloseConfirmModal = () => {
    setConfirmModalState(undefined);
  };

  return (
    <>
      {upsertingRecipeState && <Loading />}
      {/* Confirm Modal */}
      {confirmModalState && (
        <ModalConfirm
          type={confirmModalState.type}
          open={true}
          name={confirmModalState.recipe.name}
          entity="Price Recipe"
          loading={upsertingRecipeState}
          onCancel={handleCloseConfirmModal}
          onConfirm={handleConfirm}
        />
      )}

      {/* Recipe Form Modal */}
      {!!mode && (
        <PriceRecipeModalForm
          editedData={mode === Mode.Create ? null : editedRecipe}
          mode={mode}
          open={!!mode}
          quoteId={quoteId}
          onClose={() => {
            setEditedRecipe(null);
            setMode(undefined);
          }}
          onRefetch={handleRefetch}
          fromTransaction={true}
        />
      )}

      {/* Header Actions */}
      <Flex className="mb-3 justify-between">
        <Text>{''}</Text>
        <Flex gap={4}>
          <SearchBox placeholder="Search..." onChange={(e) => setSearch(e.target.value)} />
          <Button icon={<PlusOutlined />} type="primary" onClick={() => setMode(Mode.Create)} className="h-full">
            Price Recipe
          </Button>
        </Flex>
      </Flex>
      {isEmpty(filteredGroups) && <Empty description="No Price Recipes found" />}

      {/* Recipe Tables */}
      <Flex vertical gap={16}>
        {Object.entries(filteredGroups).map(([group, recipes]) => (
          <CollapseBox key={group} title={group} titleLevel={5} borderPosition="borderTop" color="orange7">
            <RecipeTableContainer>
              <div className="ag-theme-custom w-full">
                <StyledGrid
                  animateRows
                  rowDragManaged
                  rowDragEntireRow
                  rowClass="row"
                  getRowId={(params: any) => params?.data?.id}
                  rowHeight={36}
                  headerHeight={36}
                  onRowDragEnd={handleRowDragEnd(group)}
                  rowData={recipes}
                  columnDefs={mapTableColumns({
                    fields: priceRecipeFieldMetas,
                    onEdit: (id: string) => onRecipeEditClick(id),
                    onClone: (id: string) => handleOpenConfirmModal(id, 'Clone'),
                    hideActions: (params: any) => (params.data?.hideRowActions ? ['onEdit'] : []),
                    customActions: (data: any) => {
                      const actions = [
                        {
                          tooltipProps: { title: !data.isEnabled ? 'Enable' : 'Disable' },
                          buttonProps: {
                            icon: !data.isEnabled ? <CheckOutlined /> : <CloseOutlined />,
                            onClick: () => handleOpenConfirmModal(data.id, !data.isEnabled ? 'Enable' : 'Disable')
                          }
                        }
                      ];

                      // Only add range info action if there's range data
                      if (!isEmpty(data?.range?.recipeRangeTierDTOs)) {
                        actions.push({
                          tooltipProps: {
                            title: 'Range Information'
                          },
                          buttonProps: {
                            icon: <InfoOutlined />,
                            onClick: () => {
                              console.log('Range info:', data.range);
                            }
                          }
                        });
                      }

                      return actions;
                    },
                    selectionMap: selectOptionsQuery.data
                  })}
                  suppressRowClickSelection={true}
                  domLayout="autoHeight"
                  onGridReady={(params: any) => {
                    gridApiRefs.current[group] = params.api;
                  }}
                />
              </div>
            </RecipeTableContainer>
          </CollapseBox>
        ))}
      </Flex>

      {/* Step Buttons */}
      <StepButtons onNext={handleNext} onBack={onBackStep} onCancel={onCancel} />
    </>
  );
};

export default PriceRecipeStep;
