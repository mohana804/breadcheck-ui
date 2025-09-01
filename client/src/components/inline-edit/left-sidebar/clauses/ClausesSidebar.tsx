import React, { useRef, useState, useMemo, useEffect } from 'react';

import { InfoCircleOutlined, PlusOutlined, RobotOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Pagination, Tooltip, Button, Select, Input } from 'antd';
import styled from 'styled-components';

import Responding from '@/components/common/loading/Responding';
import { Text } from '@/components/custom/Typography';
import { dispatchResponseMessage } from '@/helpers/common/api';

import ClauseGenerator from './ClauseGenerator';
import { MatchedClause } from '../../hooks/useDocxMatcher';
import { runWithoutTracking } from '../../utils/trackChangesUtils';

const Sidebar = styled.div`
  background: ${(props) => props.theme.antd.colorWhite};
  border: 1px solid ${(props) => props.theme.antd.colorBorder};
  border-radius: 8px;
  padding: 16px;
  height: 100%;
`;

const ClauseHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
`;

const AddButton = styled(Button)`
  && {
    display: flex;
    align-items: center;
    gap: 4px;
    height: 28px;
    padding: 0 8px;
    font-size: 12px;
    border-radius: 4px;
    flex-shrink: 0;
  }
`;

const Label = styled.span`
  color: ${(props) => props.theme.antd.colorTextSecondary};
  font-size: 13px;
  margin-right: 8px;
`;

const StyledPagination = styled(Pagination)`
  .ant-pagination-item {
    margin: 0 4px !important;
    min-width: 32px;
  }

  .ant-pagination-prev,
  .ant-pagination-next {
    margin: 0 4px !important;
  }

  .ant-pagination-jump-prev,
  .ant-pagination-jump-next {
    margin: 0 2px !important;
  }

  .ant-pagination-options {
    margin-left: 8px;
  }
`;

const HeaderContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StyledInfoIcon = styled(InfoCircleOutlined)`
  color: ${(props) => props.theme.antd.colorPrimary || '#1677ff'};
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${(props) => props.theme.antd.colorPrimaryHover || '#1890ff'};
    transform: scale(1.1);
  }
`;

const ClauseItem = styled.li<{ $active?: boolean; $isNotInDocument?: boolean }>`
  border: 2px solid
    ${(props) => (props.$active ? (props.$isNotInDocument ? '#1677ff' : '#a259ff') : props.theme.antd.colorBorder)};
  background: ${(props) =>
    props.$active ? (props.$isNotInDocument ? '#e6f3ff' : '#f6f0ff') : props.theme.antd.colorWhite};
  border-radius: 6px;
  margin-bottom: 8px;
  padding: 12px;
  transition:
    box-shadow 0.2s,
    border 0.2s,
    background 0.2s;
  &:hover {
    box-shadow: 0 2px 8px ${(props) => props.theme.antd.colorPrimary}22;
  }
`;

const WriteWithAIButton = styled(Button)`
  && {
    display: flex;
    align-items: center;
    gap: 6px;

    .anticon {
      color: ${(props) => props.theme.antd.colorError};
    }

    &:hover .anticon {
      color: ${(props) => props.theme.antd.colorErrorHover};
    }
  }
`;

const BackButton = styled(Button)`
  && {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 16px;
  }
`;

const TruncatedText = styled.div<{ $isNotInDocument?: boolean; $active?: boolean }>`
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: pre-line;
  font-size: 14px;
  color: ${(props) => (props.$isNotInDocument && props.$active ? '#000000' : '#374151')};
  background: ${(props) => (props.$isNotInDocument && props.$active ? '#e6f3ff' : 'transparent')};
  padding: ${(props) => (props.$isNotInDocument && props.$active ? '8px' : '0')};
  border-radius: ${(props) => (props.$isNotInDocument && props.$active ? '4px' : '0')};
  border: ${(props) => (props.$isNotInDocument && props.$active ? '1px solid #b3d9ff' : 'none')};
`;

const CustomSearch = styled(Input.Search)`
  .ant-input-search-button {
    border: none !important;
  }
`;

interface ClausesListProps {
  allClauseResponse: any;
  allClausesByContractId: any;
  isLoading?: boolean;
  page: number;
  size: number;
  onChange: (newPage: number, newSize?: number) => void; //eslint-disable-line
  clauseSearchTerm: string;
  onClauseSelect?: (clause: any, source?: 'add' | 'preferred' | 'alternative') => void; //eslint-disable-line
  setLeftSidebar?: React.Dispatch<
    React.SetStateAction<{ open: boolean; type?: 'compare' | 'clause' | 'contract' | 'fields' }>
  >;
  onClauseSearch?: (clause: any) => void; //eslint-disable-line
  //eslint-disable-next-line
  matchedItems?: MatchedClause[];
  editor?: any;
  onReject: (ids: string[]) => void; //eslint-disable-line
  selectedClauseInfo?: { docxId: string | number | null; matchedId: string | number | null };
  setSelectedClauseInfo?: (info: { docxId: string | number; matchedId: string | number }) => void; //eslint-disable-line
  isTracking?: boolean;
  setIsTracking?: React.Dispatch<React.SetStateAction<boolean>>;
  onClauseFilter: (clauseName: string) => void; //eslint-disable-line
  refetchClauses?: () => void;
}

const ClausesSidebar: React.FC<ClausesListProps> = ({
  allClauseResponse,
  allClausesByContractId,
  isLoading,
  page,
  size,
  onChange,
  clauseSearchTerm,
  onClauseSelect,
  setLeftSidebar,
  onClauseSearch,
  onClauseFilter,
  matchedItems,
  editor,
  onReject,
  selectedClauseInfo,
  isTracking,
  setIsTracking,
  refetchClauses
}) => {
  const clauseFormRef = useRef<any>(null);
  const lastValidTotalRef = useRef<number>(0);
  const total = allClauseResponse?.data?.totalElements || 0;

  const contentByContract = useMemo(() => {
    return allClausesByContractId || [];
  }, [allClausesByContractId]);

  const contractClauseIds = new Set(contentByContract.map((clause: any) => clause.id));

  const [showAI, setShowAI] = useState(false);
  const [selectedClauseId, setSelectedClauseId] = useState<string | number | null>(null);
  const [clauseTypeMap, setClauseTypeMap] = useState<Record<string | number, 'preferred' | 'alternative' | undefined>>(
    {}
  );
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (total > 0) {
      lastValidTotalRef.current = total;
    }
  }, [total]);

  // const paginatedTotal =
  //   clauseSearchTerm && clauseSearchTerm.trim() !== ''
  //     ? allClauseResponse?.data?.totalElements || lastValidTotalRef.current
  //     : contentByContract.length + total;

  const paginatedTotal =
    clauseSearchTerm && clauseSearchTerm.trim() !== ''
      ? allClauseResponse?.data?.totalElements || lastValidTotalRef.current
      : total === 0 && contentByContract.length > 0
        ? contentByContract.length + lastValidTotalRef.current
        : contentByContract.length + total;

  if (total > 0 || (!isLoading && total === 0)) {
    lastValidTotalRef.current = total;
  }

  const contentAll = useMemo(() => {
    return allClauseResponse?.data?.content || [];
  }, [allClauseResponse]);
  const contentRest = contentAll.filter((c: any) => !contractClauseIds.has(c.id));

  const totalPagesContract = Math.ceil(contentByContract.length / size);

  const pagedList = useMemo(() => {
    if (clauseSearchTerm && clauseSearchTerm.trim() !== '') {
      return contentAll;
    }
    if (page < totalPagesContract) {
      const start = page * size;
      const end = start + size;
      return contentByContract.slice(start, end);
    } else {
      return contentRest;
    }
  }, [contentByContract, contentRest, contentAll, page, size, clauseSearchTerm, totalPagesContract]);

  const handleSelectRange = React.useCallback(
    (from: number, to: number) => {
      editor.chain().focus().setTextSelection({ from, to }).run();
    },
    [editor]
  );

  const highlightMatchedClause = React.useCallback(
    (clause: any) => {
      if (!matchedItems || !editor) return;
      const matchedItem = matchedItems.find(
        (item) => item.idClauseDocument === clause.id || item.idClauseContract === clause.id
      );

      if (matchedItem) {
        setTimeout(() => {
          editor.commands.setSearchTerm(`__DOCX_CC_ID__${matchedItem.idClauseDocument}`);
          const results = editor.storage.searchAndReplace?.results;
          if (results && results.length > 0) {
            results.forEach(({ from, to }: { from: number; to: number }) => {
              editor
                .chain()
                .focus()
                .setTextSelection({ from, to })
                .setMark('clauseContractMark', { id: matchedItem.idClauseContract })
                .run();
              handleSelectRange(from, to);
            });

            setTimeout(() => {
              let scrollId = clause.id;
              if (matchedItems && matchedItems.length > 0) {
                const matched = matchedItems.find((item) => item.idClauseContract === clause.id);
                if (matched && matched.idClauseDocument) {
                  scrollId = matched.idClauseDocument;
                }
              }
              const el = document.querySelector(`.docx-cc_${scrollId}`);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }, 200);
          }
        }, 300);
      }
    },
    [matchedItems, editor, handleSelectRange]
  );

  const getClauseChangeIds = (clauseId: string | number): string[] => {
    let relatedIds: (string | number)[] = [clauseId];

    if (matchedItems) {
      const item = matchedItems.find((i) => i.idClauseDocument === clauseId);
      if (item) {
        relatedIds = [item.idClauseDocument, item.idClauseContract].filter(Boolean);
      }
    }

    const changeIds: string[] = [];

    relatedIds.forEach((id) => {
      const clauseNodes = document.querySelectorAll(`.clause-contract_${id}`);
      clauseNodes.forEach((node) => {
        let parent = node.parentElement;
        while (parent) {
          if (parent.tagName.toLowerCase() === 'del' || parent.tagName.toLowerCase() === 'ins') {
            const tracked = parent.getAttribute('data-tracked');
            if (tracked) {
              try {
                const trackedObj = JSON.parse(tracked);
                if (trackedObj.id) changeIds.push(trackedObj.id);
              } catch (error) {
                console.log('error: ', error);
              }
            }
          }
          parent = parent.parentElement;
        }
        node.querySelectorAll('del, ins').forEach((child) => {
          const tracked = child.getAttribute('data-tracked');
          if (tracked) {
            try {
              const trackedObj = JSON.parse(tracked);
              if (trackedObj.id) changeIds.push(trackedObj.id);
            } catch (error) {
              console.log('error: ', error);
            }
          }
        });
      });
    });

    return changeIds.filter((id, idx, arr) => arr.indexOf(id) === idx);
  };

  const handleClauseItemClick = (clause: any) => {
    setSelectedClauseId(clause.id);
    editor?.commands.setSelectedClauseId(String(clause.id));
    if (onClauseSearch) onClauseSearch({ ...clause, _searchKey: Date.now() });
    const changeIds = getClauseChangeIds(clause.id);
    if (onReject) onReject(changeIds);
    highlightMatchedClause(clause);
  };

  const handleClauseTypeChange = async (clause: any, value: 'preferred' | 'alternative') => {
    setClauseTypeMap((prev) => ({
      ...prev,
      [clause.id]: value
    }));

    let clauseId = clause.id;
    if (matchedItems && matchedItems.length > 0) {
      const matched = matchedItems.find((item) => item.idClauseContract === clause.id);
      if (matched && matched.idClauseDocument) {
        clauseId = matched.idClauseDocument;
      }
    }

    editor.commands.setSearchTerm(`__DOCX_CC_ID__${clauseId}`);
    const results = editor.storage.searchAndReplace?.results;

    if (!results || results.length === 0) {
      dispatchResponseMessage({
        messageType: 'error',
        title: 'Clause Not Found',
        entity: 'Cannot find the clause position in the document to replace!'
      });
      return;
    }

    const insertText = value === 'preferred' ? clause.preferredClause : clause.alternativeClause;
    if (!insertText) {
      dispatchResponseMessage({
        messageType: 'error',
        title: 'Clause Content Not Found',
        entity: 'No clause content available to replace!'
      });
      return;
    }

    const deleteRanges = results.map(({ from, to }: { from: number; to: number }) => ({ from, to }));

    deleteRanges.sort((a: { from: number; to: number }, b: { from: number; to: number }) => b.from - a.from);

    let tr = editor.state.tr;
    deleteRanges.forEach(({ from, to }: { from: number; to: number }) => {
      tr = tr.delete(from, to);
    });
    editor.view.dispatch(tr);

    const insertPos = results[0].from;

    await editor
      .chain()
      .focus()
      .setTextSelection({ from: insertPos, to: insertPos })
      .insertContent([
        {
          type: 'text',
          text: insertText,
          marks: [
            {
              type: 'clauseContractMark',
              attrs: { id: clause.id, type: value }
            }
          ]
        }
      ])
      .run();
  };

  const handleWriteWithAI = () => {
    setShowAI(true);
  };

  const handleBackToClauses = () => {
    setShowAI(false);
  };

  // Helper function to check if a clause is not in the document
  const isClauseNotInDocument = (clauseId: string | number) => {
    return !contractClauseIds.has(clauseId);
  };

  return (
    <Sidebar className="h-full overflow-y-auto">
      <div className="flex justify-end mb-2 gap-2">
        {!showAI && (
          <CustomSearch
            placeholder="Search clause..."
            allowClear
            value={clauseSearchTerm}
            onChange={(e) => {
              const value = e.target.value;
              onClauseFilter?.(value);
            }}
            style={{
              marginBottom: 16,
              border: '2px solid #e0e0e0',
              borderRadius: 6
            }}
          />
        )}
        <Button shape="circle" size="small" onClick={() => setLeftSidebar?.({ open: false })}>
          X
        </Button>
      </div>
      {showAI ? (
        <>
          <div className="flex flex-row justify-between">
            <BackButton icon={<ArrowLeftOutlined />} onClick={handleBackToClauses} type="default">
              Back to Clauses
            </BackButton>
            <Button
              type="primary"
              loading={saveLoading}
              onClick={() => {
                clauseFormRef.current?.submit();
              }}
            >
              Save
            </Button>
          </div>
          <div className="h-full overflow-y-auto">
            <ClauseGenerator
              ref={clauseFormRef}
              onClauseSelect={onClauseSelect}
              onSubmitResponse={(response) => {
                dispatchResponseMessage({
                  response,
                  title: 'Save',
                  type: 'save',
                  entity: 'Clause has been created successfully!'
                });
                refetchClauses?.();
                setShowAI(false);
              }}
              setSaveLoading={setSaveLoading}
            />
          </div>
        </>
      ) : (
        <>
          <HeaderContainer>
            <HeaderLeft>
              <Text level={3} className="text-nowrap">
                Clauses
              </Text>
              <Tooltip
                title="Position your cursor in the document, then click 'Add' to insert the clause."
                placement="top"
                mouseEnterDelay={0.3}
              >
                <StyledInfoIcon />
              </Tooltip>
            </HeaderLeft>
            <Tooltip
              title="Use AI to generate custom clauses based on your requirements"
              placement="top"
              mouseEnterDelay={0.3}
            >
              <WriteWithAIButton icon={<RobotOutlined />} onClick={handleWriteWithAI}>
                Insert Clause with AI
              </WriteWithAIButton>
            </Tooltip>
          </HeaderContainer>
          <div className="h-full overflow-y-auto px-3">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Responding />
              </div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {pagedList.map((clause: any) => {
                  const currentType = clauseTypeMap[clause.id];
                  const notInDocument = isClauseNotInDocument(clause.id);
                  return (
                    <ClauseItem
                      key={clause.id}
                      $active={selectedClauseId === clause.id || selectedClauseInfo?.docxId === clause.id}
                      $isNotInDocument={notInDocument}
                      onClick={() => handleClauseItemClick(clause)}
                      style={{ cursor: 'pointer' }}
                    >
                      <ClauseHeader>
                        <div className="truncate font-semibold text-base" style={{ color: '#1677ff' }}>
                          {clause.clauseName}
                        </div>
                        <AddButton
                          type="primary"
                          size="small"
                          icon={<PlusOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onClauseSelect && editor && typeof isTracking !== 'undefined' && setIsTracking) {
                              runWithoutTracking(editor, isTracking, setIsTracking, () => {
                                onClauseSelect(clause, 'add');
                              });
                            } else if (onClauseSelect) {
                              onClauseSelect(clause, 'add');
                            }
                          }}
                        >
                          Add
                        </AddButton>
                      </ClauseHeader>
                      <Label>Clause Text:</Label>
                      <TruncatedText $isNotInDocument={notInDocument} $active={selectedClauseId === clause.id}>
                        {currentType === 'preferred'
                          ? clause.preferredText || clause.clauseText
                          : clause.alternativeText || clause.clauseText}
                      </TruncatedText>
                      <Select
                        value={currentType}
                        placeholder="Select preferred or alternative"
                        style={{ width: '100%', border: '2px solid #e0e0e0', borderRadius: 6 }}
                        onClick={(e) => e.stopPropagation()}
                        onChange={async (value) => {
                          await handleClauseTypeChange(clause, value);
                        }}
                        options={[
                          { value: 'preferred', label: 'Preferred Clause' },
                          { value: 'alternative', label: 'Alternative Clause' }
                        ]}
                      />
                    </ClauseItem>
                  );
                })}
              </ul>
            )}
          </div>
          <div className="flex items-center justify-center mt-4">
            <StyledPagination
              size="small"
              current={page + 1}
              pageSize={size}
              total={paginatedTotal}
              onChange={onChange}
            />
          </div>
        </>
      )}
    </Sidebar>
  );
};

export default ClausesSidebar;
