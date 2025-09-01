import { useContext } from 'react';

import { DynamicContext } from '../contexts/DynamicContext';

const useDynamic = () => useContext(DynamicContext);

export default useDynamic;
