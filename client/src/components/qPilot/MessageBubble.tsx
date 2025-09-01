import React, { useContext, useState } from 'react';

import { CopyOutlined, DislikeOutlined, EditOutlined, LikeOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Button, Flex, theme } from 'antd';
import { isEmpty } from 'lodash';
import Image from 'next/image';
import { JsonView, allExpanded, darkStyles, defaultStyles } from 'react-json-view-lite';
import 'react-json-view-lite/dist/index.css';
import styled from 'styled-components';

import { ThemeContext } from '@/contexts/ThemeContext';
import useAppSelector from '@/hooks/useAppSelector';
// import { usePutPdfFileMutation } from '@/redux/actions';
import { useAssociateClausesMutation } from '@/redux/actions/rasaAPI';
import { THEME } from '@/theme';
import { IAgent, IQPilotMessage, ParsedPdfType } from '@/types/qPilot';

import { FileItem } from './QPilotItemList';
import ExtractedPdfRenderer from '../common/ExtractedPdfRenderer';
import Responding from '../common/loading/Responding';
import PdfModal from '../common/modal/PdfModal';
import Checkbox from '../custom/Checkbox';
import CheckboxGroup from '../custom/CheckboxGroup';
import { Text } from '../custom/Typography';

export const StyledItem = styled(Flex)<{ $status?: 'inprogress' | 'completed' }>`
  border-radius: 4px;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  margin-right: 8px;
  width: 100%;
  background: ${(props) => (props.$status === 'inprogress' ? props.theme.antd.colorBgContainerDisabled : '')};

  button.options {
    opacity: 0 !important;
  }

  &.active,
  &:hover {
    cursor: pointer;
    background: ${(props) => (props.$status !== 'inprogress' ? props.theme.antd.colorPrimaryBg : '')};
  }
`;

export type MessageBubbleProps = IQPilotMessage & {
  agent?: IAgent;
  responding?: boolean;
  showActions?: boolean;
  conversationId?: string;
  onClickSuggestion?: () => any;
  addMessage?: (mess: any) => any; // eslint-disable-line
  handleGetPdfOutput?: (file: File, fileId: string) => void; // eslint-disable-line
};

const MessageBubble: React.FC<MessageBubbleProps> = ({
  type,
  agent,
  isUser,
  file,
  parsedPdf,
  fileId,
  message,
  responding,
  showActions,
  conversationId,
  addMessage,
  onClickSuggestion
}) => {
  const { token }: any = theme.useToken();
  const { theme: themeType } = useContext(ThemeContext);
  const user = useAppSelector((state): any => state.auth.loggedInUser);

  // const [putPdfFile] = usePutPdfFileMutation();

  const [pdfUrl, setPdfUrl] = useState('');
  const [editPdf, setEditPdf] = useState(false);
  const [selectedClauses, setSelectedClauses] = useState<String[]>([]);
  const [associateClauses] = useAssociateClausesMutation();

  const userStyle: React.CSSProperties = {
    background: token.colorPrimary,
    color: '#fff'
  };
  const agentStyle: React.CSSProperties = {
    background: token.colorFillSecondary,
    color: token.colorTextBg
  };
  const suggestionStyle: React.CSSProperties = {
    border: '1px solid ' + token.colorPrimary,
    color: token.colorPrimary
  };

  const handleClickEdit = async () => {
    setEditPdf(true);
    if (fileId) {
      const url =
        agent?.key === 'contractPdf'
          ? `${process.env.NEXT_PUBLIC_QPILOT_CONTRACT_PDF_URI}/contract/${fileId}?user_id=${user?.id}`
          : `${process.env.NEXT_PUBLIC_QPILOT_PDF_URI}/pdf/${fileId}?user_id=${user?.id}`;

      const response = await fetch(url);
      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);
      setPdfUrl(fileUrl);
    }
  };

  const handleChangeClauses = (list: any[]) => {
    setSelectedClauses(list);
  };

  const handleAssociateClauses = async () => {
    const payload = {
      name: 'add_clauses',
      entities: {
        selected_clauses: selectedClauses
      }
    };
    const response: any = await associateClauses({ payload, conversationId });

    if (addMessage)
      addMessage({
        isUser: false,
        type: 'text',
        message: response?.data?.messages[0]?.text
      });
  };

  return (
    <>
      {(agent?.key === 'pdf' || agent?.key === 'contractPdf') && parsedPdf && (
        <PdfModal
          open={editPdf}
          pdfUrl={pdfUrl}
          parsedPdf={parsedPdf}
          type={type}
          fileName={file?.name}
          onClose={() => setEditPdf(false)}
        />
      )}
      <div
        className={`mb-1 ${type === 'suggestion' ? '' : 'w-4/5'} ${isUser && type !== 'suggestion' ? 'ml-auto' : ''}`}
      >
        <Flex gap="small" className={`w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
          {!isUser && (
            <Image
              src={themeType === THEME.LIGHT ? '/chatbot/chatbot-light.png' : '/chatbot/chatbot-dark.png'}
              alt="agent-avatar"
              width={32}
              height={32}
            />
          )}
          {responding && !isUser ? (
            <Flex className="ml-1 items-center">
              <Responding />
            </Flex>
          ) : (
            <Flex vertical className={`${type === 'table' ? 'w-full' : ''} ${isUser ? 'items-end' : ''}`}>
              {(type === 'text' || !type) && (
                <div className="rounded-lg px-4 py-2" style={isUser ? userStyle : agentStyle}>
                  <Text level={2}>{<span dangerouslySetInnerHTML={{ __html: message }} />}</Text>
                </div>
              )}
              {type === 'suggestion' && (
                <div
                  className="inline-block rounded-lg px-4 py-2 cursor-pointer"
                  style={suggestionStyle}
                  onClick={onClickSuggestion}
                >
                  <Text level={2} style={{ color: 'inherit' }}>
                    {message}
                  </Text>
                </div>
              )}
              {type === 'file' && (
                <div className="p-3 rounded-lg" style={{ background: token.colorPrimaryBg }}>
                  <FileItem item={{ id: '', type: 'file', file }} hideActions />
                </div>
              )}
              {type === 'table' && parsedPdf && (
                <div className="rounded-lg p-4 w-full" style={agentStyle}>
                  <ExtractedPdfRenderer parsedPdf={parsedPdf as ParsedPdfType} />
                </div>
              )}
              {type === 'object' && parsedPdf && (
                <div className="rounded-lg p-4 w-full" style={agentStyle}>
                  <JsonView
                    data={parsedPdf}
                    shouldExpandNode={allExpanded}
                    style={themeType === THEME.DARK ? darkStyles : defaultStyles}
                  />
                </div>
              )}
              {type === 'checkbox' && (
                <div className="rounded-lg p-4 w-full" style={agentStyle}>
                  <CheckboxGroup
                    value={selectedClauses}
                    onChange={handleChangeClauses}
                    key="clauses"
                    className="w-full gap-1"
                  >
                    {!isEmpty(message) &&
                      message?.map((mess: any) => (
                        <Checkbox key={mess.label} value={mess.label} className="w-full">
                          <StyledItem
                            className={`group ${selectedClauses && selectedClauses.some((clause: any) => clause === mess.label) && 'active'}`}
                          >
                            <Flex vertical>
                              <Text level={2} ellipsis>
                                {mess.label}
                              </Text>
                              <Text level={1} className="font-normal text-xs text-neutral-400">
                                {mess.category}
                              </Text>
                            </Flex>
                          </StyledItem>
                        </Checkbox>
                      ))}
                  </CheckboxGroup>
                  <Flex justify="end" className="mt-2">
                    <Button key="Submit" size="middle" type="primary" onClick={handleAssociateClauses}>
                      Submit
                    </Button>
                  </Flex>
                </div>
              )}

              {showActions && (
                <Flex className="mt-2">
                  {isUser
                    ? [
                        <></>
                        // <Button key="edit" size="small" type="text" icon={<EditOutlined />} />,
                        // <Button key="delete" size="small" type="text" icon={<DeleteOutlined />} />
                      ]
                    : [
                        <Button key="like" size="small" type="text" icon={<LikeOutlined />} />,
                        <Button key="dislike" size="small" type="text" icon={<DislikeOutlined />} />,
                        <Button key="copy" size="small" type="text" icon={<CopyOutlined />} />,
                        <Button key="share" size="small" type="text" icon={<ShareAltOutlined />} />,
                        <>
                          {(type === 'table' || type === 'object') && (
                            <Button
                              key="Update"
                              size="small"
                              type="text"
                              icon={<EditOutlined />}
                              onClick={handleClickEdit}
                            />
                          )}
                        </>
                      ]}
                </Flex>
              )}
            </Flex>
          )}
        </Flex>
      </div>
    </>
  );
};

export default MessageBubble;
