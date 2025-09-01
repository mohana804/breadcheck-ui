import { ParsedPdfObjectType } from './types';

export const formatPdfOutput = (parsedPdf: ParsedPdfObjectType | undefined) => {
  if (!parsedPdf || typeof parsedPdf !== 'object') {
    return <span>No data available</span>;
  }

  const { metadata, clauses } = parsedPdf;

  return (
    <div style={{ padding: '5px' }}>
      {/* Metadata Section */}
      {metadata && (
        <div style={{ marginBottom: '10px' }}>
          <strong style={{ fontSize: '14px' }}>Metadata:</strong>
          {Object.entries(metadata).map(([key, value]: [string, any]) => {
            const displayLabel = value?.label || key;
            const displayValue =
              value?.value ?? (typeof value === 'string' || typeof value === 'boolean' ? value : null);
            return (
              <p key={key} style={{ margin: '5px 0' }}>
                <strong>{displayLabel}:</strong> {displayValue ?? 'N/A'}
              </p>
            );
          })}
        </div>
      )}

      {/* Clauses Section */}
      {clauses && Array.isArray(clauses) && clauses.length > 0 && (
        <div>
          <strong style={{ fontSize: '14px' }}>Clauses:</strong>
          {clauses.map((clause: { clauseName: string; clauseText: string }, index: number) => (
            <p key={index} style={{ margin: '5px 0' }}>
              <strong>{clause.clauseName || `Clause ${index + 1}`}:</strong>{' '}
              {clause.clauseText || 'No clause text provided'}
            </p>
          ))}
        </div>
      )}

      {!metadata && (!clauses || clauses.length === 0) && <span>No metadata or clauses available</span>}
    </div>
  );
};
