import { useState } from 'react';

import { CheckCircleOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Flex, Input, message, Modal, Tabs, Tooltip, Typography, Upload } from 'antd';
import { SketchPicker } from 'react-color';
import { default as ReactSignatureCanvas, default as SignaturePad } from 'react-signature-canvas';

const { TabPane } = Tabs;

const DocumentSignatureModal = ({ open, onSign, onCancel, onDelete }: any) => {
  const [signType, setSignType] = useState('draw');
  const [sigColor, setSigColor] = useState('#000');
  const [sigText, setSigText] = useState('');
  const [signatureFile, setSignatureFile] = useState(null);
  const [sigCanvas, setSigCanvas] = useState<ReactSignatureCanvas | null>(null);
  const [signed, setSigned] = useState(false);

  const handleClearDraw = () => {
    if (sigCanvas) {
      sigCanvas.clear();
      setSigned(false);
    }
  };

  const handleSign = () => {
    if (signType === 'type') {
      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = 488;
      offscreenCanvas.height = 200;
      const context = offscreenCanvas.getContext('2d');
      if (context) {
        context.font = '150px Arial';
        context.fillStyle = sigColor;
        context.fillText(sigText, 0, 150);
      }
      const dataUrl = offscreenCanvas.toDataURL();
      onSign(dataUrl);
    } else if (sigCanvas && signType === 'draw') {
      sigCanvas.getCanvas().setAttribute('lineWidth', '7');
      const dataUrl = sigCanvas.toDataURL();
      onSign(dataUrl);
    } else if (signatureFile && signType === 'upload') {
      const dataUrl = URL.createObjectURL(signatureFile);

      onSign(dataUrl);
    }
    handleCancel();
  };

  const handleUpload = ({ file }: any) => {
    if (file.type.startsWith('image/')) {
      setSignatureFile(file);
      setSigned(true);
    } else {
      message.error('Only image files are allowed!');
    }
  };

  const handleCancel = () => {
    handleClearDraw();
    onCancel();
  };

  const handleDelete = () => {
    if (onDelete) {
      onDelete();
      handleCancel();
    }
  };

  return (
    <Modal
      title="Document Signature"
      open={open}
      onCancel={handleCancel}
      footer={[
        onDelete && (
          <Button key="delete" danger onClick={handleDelete}>
            Delete
          </Button>
        ),
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button key="sign" type="primary" onClick={handleSign} disabled={!signed}>
          Sign
        </Button>
      ]}
    >
      <Tabs activeKey={signType} onChange={setSignType}>
        <TabPane tab="Draw" key="draw">
          <Typography.Paragraph>Draw your signature below:</Typography.Paragraph>
          <Flex justify="space-between" align="center" className="mb-4">
            <Flex align="center" gap={8}>
              <Typography.Text>Color:</Typography.Text>
              <Tooltip
                title={<SketchPicker color={sigColor} onChangeComplete={(color: any) => setSigColor(color.hex)} />}
                placement="bottom"
                color="white"
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: sigColor,
                    border: '1px solid #ccc',
                    cursor: 'pointer'
                  }}
                ></div>
              </Tooltip>
            </Flex>
            <Button onClick={handleClearDraw}>Clear</Button>
          </Flex>
          <div style={{ width: '488px', height: '152px', border: '1px dashed #ccc' }}>
            <SignaturePad
              ref={(ref: any) => setSigCanvas(ref)}
              penColor={sigColor}
              onEnd={() => setSigned(true)}
              canvasProps={{
                width: 488,
                height: 152,
                style: { width: '488px', height: '152px' }
              }}
            />
          </div>
        </TabPane>
        <TabPane tab="Type" key="type">
          <Typography.Paragraph>Type your signature:</Typography.Paragraph>
          <Flex justify="space-between" align="center" className="mb-4">
            <Flex align="center" gap={8}>
              <Typography.Text>Color:</Typography.Text>
              <Tooltip
                title={<SketchPicker color={sigColor} onChangeComplete={(color: any) => setSigColor(color.hex)} />}
                placement="bottom"
                color="white"
              >
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: sigColor,
                    border: '1px solid #ccc',
                    cursor: 'pointer'
                  }}
                ></div>
              </Tooltip>
            </Flex>
            <Button onClick={handleClearDraw}>Clear</Button>
          </Flex>
          <Input
            placeholder="Type here"
            onChange={(e) => {
              setSigText(e.target.value);
              setSigned(!!e.target.value);
            }}
          />
        </TabPane>
        <TabPane tab="Upload" key="upload">
          <Typography.Paragraph>Upload your signature file:</Typography.Paragraph>
          <Upload beforeUpload={() => false} onChange={handleUpload} showUploadList={false}>
            <Button icon={<UploadOutlined />}>Click to Upload</Button>
          </Upload>
          {signatureFile && <CheckCircleOutlined style={{ color: 'green', marginLeft: 8 }} />}
        </TabPane>
      </Tabs>
    </Modal>
  );
};

export default DocumentSignatureModal;
