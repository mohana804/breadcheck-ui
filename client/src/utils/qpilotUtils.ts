export const convertMarkdownToHtml = (content: string): string => {
  console.log('Converting markdown to HTML:', content);
  const lines = content.split('\n').filter((line) => line.trim());
  let htmlLines: string[] = [];
  let inMainList = false;
  let inSubList = false;

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('- **')) {
      if (!inMainList) {
        htmlLines.push('<ul style="list-style-type: disc; padding-left: 20px;">');
        inMainList = true;
      }
      if (inSubList) {
        htmlLines.push('</ul>');
        inSubList = false;
      }
      const text = trimmed.replace(/-\s*\*\*(.+?)\*\*/, '<b>$1</b>');
      htmlLines.push(`<li style="margin-bottom: 8px;">${text}`);
    } else if (trimmed.startsWith('  - **') && inMainList) {
      if (!inSubList) {
        htmlLines.push('<ul style="list-style-type: none; padding-left: 20px;">');
        inSubList = true;
      }
      // eslint-disable-next-line
      const match = trimmed.match(/-\s*\*\*([^\:]+)\:\*\*\s*(.+)/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        htmlLines.push(`<li><span style="font-weight: 500;">${key}:</span> ${value}</li>`);
      } else {
        // eslint-disable-next-line
        const text = trimmed.replace(/-\s*\*\*(.+?)\*\*/, '<b>$1</b>');
        htmlLines.push(`<li>${text}</li>`);
      }
    } else {
      if (inSubList) {
        htmlLines.push('</ul>');
        inSubList = false;
      }
      if (inMainList) {
        htmlLines.push('</li></ul>');
        inMainList = false;
      }
      htmlLines.push(`<p style="margin: 8px 0;">${trimmed}</p>`);
    }
  });

  if (inSubList) {
    htmlLines.push('</ul>');
  }
  if (inMainList) {
    htmlLines.push('</li></ul>');
  }

  const result = htmlLines.join('\n').trim();
  console.log('Converted HTML:', result);
  return result;
};

export const isTabularResponse = (message: string): boolean => {
  console.log('Checking if message is tabular:', message);
  if (typeof message !== 'string') {
    console.log('Non-string message:', message);
    return false;
  }
  const lines = message.split('\n');
  const tableLines = lines.filter((line: string) => line.trim().startsWith('|') && line.includes('Opportunity Name'));
  const listLines = lines.filter((line: string) => line.trim().startsWith('- **') && !line.includes('---'));
  console.log('isTabularResponse check:', {
    message,
    tableLines,
    listLines,
    hasStructured: tableLines.length > 0 || listLines.length > 0
  });
  return tableLines.length > 0 || listLines.length > 0;
};

export const parseOpportunityResponse = (
  content: string
): { data: any[] | string; columns?: any[]; footer?: string; type: 'table' | 'list' } => {
  const lines = content.split('\n').filter((line) => line.trim());
  let data: any[] = [];
  let columns: any[] = [];
  let footer = '';
  let inTable = false;
  let headers: string[] = [];

  const isListFormat = lines.some((line) => line.trim().startsWith('- **') && !line.includes('---'));
  if (isListFormat) {
    return {
      data: convertMarkdownToHtml(content),
      columns: [],
      footer: '',
      type: 'list'
    };
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('|') && !line.includes('---')) {
      if (!inTable) {
        headers = line
          .split('|')
          .map((cell) => cell.trim())
          .filter((cell) => cell);
        headers.forEach((header) => {
          columns.push({
            title: header,
            dataIndex: header.toLowerCase().replace(/\s+/g, '_'),
            key: header.toLowerCase().replace(/\s+/g, '_'),
            width: Math.max(120, header.length * 10),
            ellipsis: true
          });
        });
        inTable = true;
        continue;
      }

      const cells = line
        .split('|')
        .map((cell) => cell.trim())
        .filter((cell) => cell);
      if (cells.length === headers.length) {
        const row: any = {};
        headers.forEach((header, index) => {
          row[header.toLowerCase().replace(/\s+/g, '_')] = cells[index];
        });
        data.push(row);
      }
    } else if (inTable && !line.startsWith('|')) {
      inTable = false;
      footer = lines.slice(i).join('\n').trim();
      break;
    }
  }

  return { data, columns, footer, type: 'table' };
};
