import React, { useState, useEffect } from 'react';

import { Button, Tag, Select, Steps } from 'antd';
import styled from 'styled-components';

import { Reviewer } from '@/components/clm/contract/InlineEditModal';
import ModalConfirm from '@/components/common/modal/ModalConfirm';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';
import { getLocalStorage } from '@/utils/localStorage';

const ChangesContainer = styled.div`
  max-height: 100%;
  overflow-y: auto;
  padding-right: 10px;
`;

const ChangeItem = styled.div`
  margin-bottom: 10px;
  padding: 10px;
  border: 1px solid ${({ theme }) => theme.antd.colorBorder};
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const StyledText = styled.p`
  margin: 4px 0;
  font-size: 14px;
  color: ${({ theme }) => theme.antd.colorTextSecondary};
  line-height: 1.5;
`;

const LabelText = styled.span`
  font-weight: bold;
  color: ${({ theme }) => theme.antd.colorText};
  margin-right: 8px;
`;

const ValueText = styled.span`
  font-weight: normal;
  color: ${({ theme }) => theme.antd.colorPrimary};
`;

const ElementTypeTag = styled(Tag)<{ $elementType: string }>`
  margin-left: 8px;
  ${({ $elementType }) => {
    switch ($elementType) {
      case 'table':
        return 'background-color: #e6f7ff; border-color: #91d5ff; color: #1890ff;';
      case 'table-row':
        return 'background-color: #f6ffed; border-color: #b7eb8f; color: #52c41a;';
      case 'table-cell':
        return 'background-color: #fff2e8; border-color: #ffbb96; color: #fa541c;';
      case 'insert':
        return 'background-color: #f0f9ff; border-color: #91caff; color: #1677ff;';
      case 'delete':
        return 'background-color: #fff1f0; border-color: #ffccc7; color: #ff4d4f;';
      default:
        return 'background-color: #f5f5f5; border-color: #d9d9d9; color: #666666;';
    }
  }}
`;

const NoIconSteps = styled(Steps)`
  .ant-steps-icon {
    display: none !important;
  }
`;

type TrackChangeListProps = {
  changesList: any[];
  onAccept: (ids: string[]) => void; //eslint-disable-line
  onReject: (ids: string[]) => void; //eslint-disable-line
  onSaveNewVersion: (status?: string) => void; //eslint-disable-line
  onSave: (status?: string, shouldClose?: boolean) => void; //eslint-disable-line
  selectedReviewer: Reviewer | undefined;
  setSelectedReviewer: React.Dispatch<React.SetStateAction<Reviewer | undefined>>;
  reviewer?: Reviewer;
  entityType?: 'agreement' | 'template';
  fileInfo?: any;
  selectKey?: string | number;
};

const TrackChanges: React.FC<TrackChangeListProps> = ({
  changesList,
  onAccept,
  onReject,
  onSaveNewVersion,
  onSave,
  selectedReviewer,
  setSelectedReviewer,
  reviewer,
  entityType = 'agreement',
  fileInfo,
  selectKey
}) => {
  const localEmail = getLocalStorage('email');
  const isFinalStatus = fileInfo?.status === 'Accepted' || fileInfo?.status === 'Rejected';
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmType, setConfirmType] = useState<'accept' | 'reject' | null>(null);

  const allUsersQuery = useGetAllRbacObjectsQuery({ pathName: ApiPathNames.Rbac.user });
  const users = allUsersQuery.data || [];

  const formatElementType = (elementType: string) => {
    switch (elementType) {
      case 'table':
        return 'Table';
      case 'table-row':
        return 'Table Row';
      case 'table-cell':
        return 'Table Cell';
      case 'insert':
        return 'Insert';
      case 'delete':
        return 'Delete';
      default:
        return 'Text';
    }
  };

  let reviewerId: string | undefined = undefined;
  let reviewerEmail: string | undefined = undefined;
  if (reviewer) {
    if (typeof reviewer === 'string') {
      try {
        const parsed = JSON.parse(reviewer);
        reviewerId = parsed?.id;
        reviewerEmail = parsed?.email;
      } catch {
        reviewerId = undefined;
        reviewerEmail = undefined;
      }
    } else {
      reviewerId = reviewer.id;
      reviewerEmail = reviewer.email;
    }
  }

  useEffect(() => {
    if (isFinalStatus && !!reviewerEmail && reviewerEmail !== localEmail) {
      if (typeof reviewer === 'string') {
        try {
          const parsed = JSON.parse(reviewer);
          setSelectedReviewer(parsed);
        } catch {
          setSelectedReviewer(undefined);
        }
      } else {
        setSelectedReviewer(reviewer);
      }
    }
  }, [reviewerEmail, localEmail, reviewer, setSelectedReviewer, fileInfo?.status, isFinalStatus]);

  const formatOperationType = (change: any) => {
    const operation = change?.dataTracked?.operation;
    const elementType = change?.elementType;

    if (elementType && elementType !== 'text') {
      return `${operation || 'Change'} - ${formatElementType(elementType)}`;
    }

    return operation || 'Change';
  };

  const filteredChangesList = changesList.filter(
    (change) =>
      !(
        (change.elementType === 'table' || change.elementType === 'table-row' || change.elementType === 'table-cell') &&
        change?.dataTracked?.operation === 'delete'
      )
  );

  // Determine if the current user is allowed to review changes
  let isReviewer = false;
  const isDraftStatus = fileInfo?.status === 'Draft'; //eslint-disable-line
  if (entityType === 'template') {
    isReviewer = true;
  } else {
    const localEmail = localStorage.getItem('email');
    let reviewerEmail = undefined;
    if (reviewer) {
      if (typeof reviewer === 'string') {
        try {
          reviewerEmail = JSON.parse(reviewer)?.email;
        } catch {
          reviewerEmail = undefined;
        }
      } else {
        reviewerEmail = reviewer.email;
      }
    }
    isReviewer = localEmail && reviewerEmail && localEmail === reviewerEmail;
  }

  // Temporary reviewer: if no official reviewer is set, allow the selected reviewer to review if emails match
  const isTempReviewer =
    !reviewer && selectedReviewer && selectedReviewer.email && localEmail && selectedReviewer.email === localEmail;

  // User can review if they are the official reviewer or a temporary reviewer
  const canReview = isReviewer || isTempReviewer;

  return (
    <>
      {(isReviewer || isTempReviewer) && (
        <NoIconSteps percent={60} size="small" items={[{ title: 'Review Changes' }]} style={{ marginBottom: 16 }} />
      )}
      {(isFinalStatus || (entityType !== 'template' && !(isReviewer && reviewer))) && (
        <>
          <div style={{ marginBottom: 4, fontWeight: 500 }}>Reviewer:</div>
          <Select
            key={selectKey}
            showSearch
            style={{ width: 200, marginBottom: 16 }}
            placeholder="Select user"
            value={isFinalStatus ? undefined : selectedReviewer?.id || reviewerId}
            onChange={(id) => {
              const user = users.find((u: any) => u.id === id);
              setSelectedReviewer(user);
            }}
            loading={allUsersQuery.isLoading}
            allowClear
            disabled={
              !!reviewerEmail &&
              reviewerEmail !== localEmail &&
              fileInfo?.status !== 'Accepted' &&
              fileInfo?.status !== 'Rejected'
            }
            options={users.map((user: any) => ({
              label: user.name || user.username || user.email || user.id,
              value: user.id
            }))}
            filterOption={(input, option) => {
              const user = users.find((u: any) => u.id === option?.value);
              if (!user) return false;
              const searchStr = (user.name + user.username + user.email + user.id).toLowerCase();
              return searchStr.includes(input.toLowerCase());
            }}
          />
        </>
      )}
      <ChangesContainer>
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <Button
            type="primary"
            onClick={() => {
              if (localStorage.getItem('isReviewingVersion') === 'true' || !!reviewer || isTempReviewer) {
                setConfirmType('accept');
                setConfirmOpen(true);
              } else {
                onAccept(filteredChangesList.map((change) => change.id));
              }
            }}
            disabled={
              filteredChangesList.length === 0 ||
              (isFinalStatus ? !localEmail || !selectedReviewer || localEmail !== selectedReviewer.email : !canReview)
            }
          >
            Accept All
          </Button>
          <Button
            onClick={() => {
              if (localStorage.getItem('isReviewingVersion') === 'true' || !!reviewer || isTempReviewer) {
                setConfirmType('reject');
                setConfirmOpen(true);
              } else {
                onReject(filteredChangesList.map((change) => change.id));
              }
            }}
            disabled={
              filteredChangesList.length === 0 ||
              (isFinalStatus ? !localEmail || !selectedReviewer || localEmail !== selectedReviewer.email : !canReview)
            }
          >
            Reject All
          </Button>
        </div>

        {filteredChangesList.map((change, index) => (
          <ChangeItem key={index}>
            <StyledText>
              <LabelText>Author:</LabelText>
              <ValueText>
                {' '}
                {(change?.dataFirstEditor || change?.dataTracked?.authorID || '').replace(/^(online:|normal:)/, '')}
              </ValueText>
            </StyledText>
            <StyledText>
              <LabelText>Reviewer:</LabelText>
              <ValueText>
                {selectedReviewer
                  ? selectedReviewer.email
                  : (() => {
                      if (!reviewer) return '';
                      if (typeof reviewer === 'string') {
                        try {
                          return JSON.parse(reviewer)?.email || '';
                        } catch {
                          return '';
                        }
                      }
                      return reviewer.email || '';
                    })()}
              </ValueText>
            </StyledText>
            <StyledText>
              <LabelText>Type:</LabelText>
              <ValueText>{formatOperationType(change)}</ValueText>
              <ElementTypeTag $elementType={change?.elementType || 'text'}>
                {formatElementType(change?.elementType || 'text')}
              </ElementTypeTag>
            </StyledText>
            <StyledText>
              <LabelText>Content:</LabelText>
              <ValueText>{change?.text || 'No content'}</ValueText>
            </StyledText>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <Button
                type="primary"
                size="small"
                onClick={() => {
                  if (
                    filteredChangesList.length === 1 &&
                    (localStorage.getItem('isReviewingVersion') === 'true' || !!reviewer || isTempReviewer)
                  ) {
                    setConfirmType('accept');
                    setConfirmOpen(true);
                  } else {
                    onAccept([change?.id]);
                  }
                }}
                disabled={
                  isFinalStatus ? !localEmail || !selectedReviewer || localEmail !== selectedReviewer.email : !canReview
                }
              >
                Accept
              </Button>
              <Button
                size="small"
                onClick={() => {
                  if (
                    filteredChangesList.length === 1 &&
                    (localStorage.getItem('isReviewingVersion') === 'true' || !!reviewer || isTempReviewer)
                  ) {
                    setConfirmType('reject');
                    setConfirmOpen(true);
                  } else {
                    onReject([change?.id]);
                  }
                }}
                disabled={
                  isFinalStatus ? !localEmail || !selectedReviewer || localEmail !== selectedReviewer.email : !canReview
                }
              >
                Reject
              </Button>
            </div>
          </ChangeItem>
        ))}
        <ModalConfirm
          type={confirmType === 'accept' ? 'Accept' : 'Reject'}
          open={confirmOpen}
          entity="change"
          bulk
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            const isReviewerEmail =
              reviewer &&
              localEmail &&
              (typeof reviewer === 'string'
                ? (() => {
                    try {
                      return JSON.parse(reviewer)?.email;
                    } catch {
                      return undefined;
                    }
                  })()
                : reviewer.email) === localEmail;

            const isAcceptedAndSelectedReviewer =
              fileInfo?.status === 'Accepted' &&
              localEmail &&
              selectedReviewer &&
              localEmail === selectedReviewer.email;

            if (confirmType === 'accept') {
              onAccept(filteredChangesList.map((change) => change.id));
              if (isAcceptedAndSelectedReviewer) {
                onSave('accepted', true);
              } else if (isTempReviewer || isReviewerEmail) {
                onSave('accepted', true);
              } else if (onSaveNewVersion) {
                onSaveNewVersion('accepted');
              }
            } else if (confirmType === 'reject') {
              onReject(filteredChangesList.map((change) => change.id));
              if (isAcceptedAndSelectedReviewer) {
                onSave('rejected', true);
              } else if (isTempReviewer || isReviewerEmail) {
                onSave('rejected', true);
              } else if (onSaveNewVersion) {
                onSaveNewVersion('rejected');
              }
            }
            setConfirmOpen(false);
          }}
        />
      </ChangesContainer>
    </>
  );
};

export default TrackChanges;
