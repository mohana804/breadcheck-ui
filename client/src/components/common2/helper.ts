import React from 'react';

import { v4 as uuidV4 } from 'uuid';

export const addKeyForComponents = (comps: React.ReactNode[], keyPrefix: string) => {
  return comps.map((comp) =>
    React.isValidElement(comp) ? React.cloneElement(comp, { key: comp.key ?? `${keyPrefix}-${uuidV4()}` }) : comp
  );
};
