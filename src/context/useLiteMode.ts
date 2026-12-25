import { createContext, useContext } from 'react';

export interface LiteModeValue {
  /** True when Save-Data, low memory (<=2GB), or sustained <40fps detected */
  isLite: boolean;
  /** True on coarse pointer / touch devices */
  isTouch: boolean;
  /** True on low-end CPU/RAM (<=4 cores or <=4GB) */
  isLowEnd: boolean;
}

export const LiteModeContext = createContext<LiteModeValue>({
  isLite: false,
  isTouch: false,
  isLowEnd: false,
});

export function useLiteMode() {
  return useContext(LiteModeContext);
}
