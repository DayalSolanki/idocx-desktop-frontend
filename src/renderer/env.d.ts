/// <reference types="vite/client" />
import type { IdocxApi } from '../shared/types';

declare global {
  interface Window { idocx: IdocxApi }
}
