import axios from 'axios';

import { docGen_uri } from '@/redux/actions';
import { ITemplate } from '@/types/template';
import { getLocalStorage } from '@/utils/localStorage';

export const uploadTemplateDocx = async (resultId: string, fileInfo: any, upsertTemplate: any) => {
  const formData = new FormData();
  const token = getLocalStorage('accessToken');
  const response = await axios({
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    method: 'GET',
    responseType: 'blob',
    url: `${docGen_uri}/download-agreement/${resultId}`
  });
  const arrayBuffer = response.data;
  if (arrayBuffer) {
    const docxBlob = new Blob([arrayBuffer], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    formData.append('file', docxBlob, fileInfo?.fileName);
  }
  const { name, type, event, description } = fileInfo;
  const templateRequest = { name, type, event, description };
  formData.append('templateRequest', JSON.stringify(templateRequest));
  await upsertTemplate({ pathName: 'templates', payload: formData });
};

export const handleDownloadTemplate = async (fileInfo: ITemplate, id: string) => {
  const { fileType, name, filePath } = fileInfo;
  const token = getLocalStorage('accessToken');

  axios({
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    method: 'GET',
    responseType: 'blob',
    url: `${docGen_uri}/download-agreement/${id}`
  }).then((response: any) => {
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    let extension: string | undefined = '';
    if (fileType) {
      extension = fileType;
    } else if (filePath) {
      const parts = filePath.split('.');
      if (parts.length > 1) {
        extension = parts.pop();
      }
    }
    link.setAttribute('download', `${name}.${extension}`);
    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
  });
};
