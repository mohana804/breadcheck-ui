const commentInputStyles = {
  suggestions: {
    list: {
      backgroundColor: 'white',
      border: '1px solid rgba(0,0,0,0.15)',
      fontSize: 14,
      borderRadius: 8,
      boxShadow: '0 8px 16px rgba(0,0,0,0.2), 0 4px 6px rgba(0,0,0,0.1)',
      position: 'relative' as const,
      zIndex: 9999,
      left: 0,
      right: 'auto',
      minWidth: '200px',
      maxHeight: 100,
      overflowY: 'auto' as const
    },
    item: {
      padding: '8px',
      cursor: 'pointer',
      transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
      backgroundColor: '#fff',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',

      '&focused': {
        backgroundColor: '#e6f7ff',
        boxShadow: '0 4px 8px rgba(0,0,0,0.2)'
      }
    }
  }
};

export default commentInputStyles;
