import React from 'react';

import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, GlobalToken, theme } from 'antd';
import Image from 'next/image';

import { generateModalTitle } from '@/components/common/modal/helper';
import { SearchBox } from '@/components/custom/Input';
import Modal from '@/components/custom/Modal';
import { mapEntityIcon, mapEntityColors } from '@/helpers/common/icon';

const templates = [
  {
    img: '/workspace/template-1.png',
    name: 'Template 01',
    tag: 'Billing',
    updated: '5 days ago'
  },
  {
    img: '/workspace/template-2.png',
    name: 'Template 02',
    tag: 'Contract',
    updated: '5 days ago'
  },
  {
    img: '/workspace/template-3.png',
    name: 'Template 03',
    tag: 'Account',
    updated: '5 days ago'
  },
  {
    img: '/workspace/template-4.png',
    name: 'Template 04',
    tag: 'Quote',
    updated: '5 days ago'
  }
];

type Props = {
  open: boolean;
  onCancel: () => void;
  onCreateFromScratch?: () => void;
  onSelectTemplate?: (tpl: any) => void; // eslint-disable-line
  data?: any;
  viewMode?: boolean;
};

const CreateWorkspaceModal: React.FC<Props> = ({
  open,
  onCancel,
  onCreateFromScratch,
  onSelectTemplate,
  data,
  viewMode = false
}) => {
  const { token }: any = theme.useToken();
  return (
    <Modal
      open={open}
      title={
        viewMode ? generateModalTitle(['Workspace', 'View']) : generateModalTitle(['Workspace Platform', 'Create'])
      }
      width={1300}
      onCancel={onCancel}
      footer={<Button onClick={onCancel}>Close</Button>}
      style={{ padding: 0 }}
    >
      <div className="px-8 pt-8 pb-4 rounded-lg min-h-[400px]">
        {viewMode && data ? (
          <div>
            <h2 className="text-xl font-semibold mb-4">Workspace Information</h2>
            <div className="mb-2">
              <b>Name:</b> {data.name}
            </div>
            <div className="mb-2">
              <b>Type:</b> {data.type}
            </div>
            <div className="mb-2">
              <b>Status:</b> {data.status}
            </div>
            <div className="mb-2">
              <b>Created By:</b> {data.createdBy}
            </div>
            {/* Add more fields as needed */}
          </div>
        ) : (
          <>
            <div className="flex gap-8 mb-10 justify-center">
              <div
                className="flex flex-col items-center justify-center w-[320px] h-[140px] border-2 border-dashed rounded-xl cursor-pointer hover:shadow-lg transition group"
                style={{
                  border: `1px solid ${token.colorBorder}`,
                  backgroundColor: token.colorTextBtn
                }}
                onClick={onCreateFromScratch}
              >
                <PlusOutlined className="text-4xl text-gray-500 group-hover:text-primary" />
                <div className="mt-3 text-lg font-medium">Create From Scratch</div>
              </div>
              <div
                className="flex flex-col items-center justify-center w-[320px] h-[140px] border-2 border-dashed rounded-xl cursor-pointer hover:shadow-lg transition group"
                style={{
                  border: `1px solid ${token.colorBorder}`,
                  backgroundColor: token.colorTextBtn
                }}
                onClick={() => onSelectTemplate && onSelectTemplate(null)}
              >
                <UploadOutlined className="text-4xl text-gray-500 group-hover:text-primary" />
                <div className="mt-3 text-lg font-medium">Select from Templates</div>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="text-xl font-semibold">Templates</div>
              <SearchBox placeholder="Search something..." className="w-[320px]" />
            </div>
            <div className="flex flex-wrap gap-6 mb-8">
              {templates.map((tpl) => (
                <div
                  key={tpl.name}
                  className="rounded-2xl p-4 flex-1 min-w-[250px] max-w-[290px] cursor-pointer hover:shadow-lg transition flex flex-col"
                  style={{
                    border: `1px solid ${token.colorBorder}`,
                    backgroundColor: token.colorTextBtn
                  }}
                  onClick={() => onSelectTemplate && onSelectTemplate(tpl)}
                >
                  <div className="flex-1 flex items-center justify-center mb-3">
                    <Image src={tpl.img} alt={tpl.name} width={220} height={90} className="rounded-xl object-contain" />
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{mapEntityIcon({ entity: tpl.tag || 'template', size: 22 })}</span>
                    <span className="font-medium text-base">{tpl.name}</span>
                  </div>
                  <div className="text-xs text-gray-500 mb-2">Last update: {tpl.updated}</div>
                  <div>
                    <span
                      className="px-3 py-1 rounded text-xs font-semibold"
                      style={{ background: token[mapEntityColors(tpl.tag)?.bg as keyof GlobalToken] as string }}
                    >
                      {tpl.tag}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};

export default CreateWorkspaceModal;
