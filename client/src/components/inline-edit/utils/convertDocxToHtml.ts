import { renderAsync } from 'docx-preview';

const convertBlobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const convertBlobImagesToBase64 = async (html: string): Promise<string> => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const images = Array.from(doc.querySelectorAll('img'));

  for (const img of images) {
    const src = img.src;
    if (src.startsWith('blob:')) {
      try {
        const response = await fetch(src);
        const blob = await response.blob();
        const base64 = await convertBlobToBase64(blob);
        img.src = base64;
      } catch (error) {
        console.log('Error converting blob to base64:', error);
      }
    }
  }

  return doc.documentElement.outerHTML;
};

export const renderDocx = async (
  arrayBuffer: any,
  bodyRef: React.RefObject<HTMLDivElement>, //eslint-disable-line
  styleRef: React.RefObject<HTMLDivElement>, //eslint-disable-line
  setIsTracking: any
) => {
  try {
    setIsTracking(false);
    const bodyDiv = bodyRef.current || document.createElement('div');
    const styleDiv = styleRef.current || document.createElement('div');
    const options = { className: 'docx', inWrapper: false, renderChanges: true };
    await renderAsync(arrayBuffer, bodyDiv, styleDiv, options);
    let content = bodyDiv.innerHTML;
    content = await convertBlobImagesToBase64(content);

    return content;
  } catch (error) {
    console.log(error);
  }
};
