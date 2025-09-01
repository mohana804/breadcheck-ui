import { useContext } from 'react';

import { CatalogContext } from '../contexts/CatalogContext';

const useCatalog = () => useContext(CatalogContext);

export default useCatalog;
