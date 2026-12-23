import type { OpenedFile } from '../shared/types';
import * as docxViewer from './viewers/docxViewer';

export interface Viewer {
  extensions: string[];
  render(file: OpenedFile): Promise<HTMLElement>;
}

/** New formats register here instead of editing the core. */
const VIEWERS: Viewer[] = [docxViewer];

export function viewerFor(fileName: string): Viewer | undefined {
  const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
  return VIEWERS.find((v) => v.extensions.includes(ext));
}
