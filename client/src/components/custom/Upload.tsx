'use client';
import React, { useState } from 'react';

import { CloudUploadOutlined } from '@ant-design/icons';
import { Image, UploadFile, UploadProps, Upload as AntUpload } from 'antd';
// import Dragger from 'antd/es/upload/Dragger';
// import styled from 'styled-components';

// import { inputDefaultShadow } from '@/theme/shadows';

// const StyledDragger = styled(Dragger)`
//   .ant-upload {
//     border: none !important;
//     box-shadow: ${inputDefaultShadow};
//   }
// `;

const Upload: React.FC<UploadProps> = ({ ...props }) => {
  // console.log('props: ', props);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  //const [fileList, setFileList] = useState<UploadFile[]>([]);

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    console.log(newFileList);
    //setFileList(newFileList);
  };

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = URL.createObjectURL(file.originFileObj as any);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
  };

  return (
    <>
      <AntUpload
        listType="picture-card"
        onPreview={handlePreview}
        onChange={handleChange}
        //fileList={fileList}
        {...props}
      >
        <div>
          <CloudUploadOutlined />
          <div style={{ marginTop: 8 }}>Upload</div>
        </div>
      </AntUpload>
      {previewImage && (
        <Image
          alt="image"
          wrapperStyle={{ display: 'none' }}
          preview={{
            visible: previewOpen,
            onVisibleChange: (visible) => setPreviewOpen(visible),
            afterOpenChange: (visible) => !visible && setPreviewImage('')
          }}
          src={previewImage}
        />
      )}
    </>
  );
};

export default Upload;
