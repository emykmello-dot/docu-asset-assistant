
export interface Asset {
  id: string;
  keyword: string;
  originalImage: string; // base64
  aspectRatio: string;
  status: 'pending' | 'completed' | 'error';
  timestamp: number;
}

export interface ProjectTab {
  id: string;
  name: string;
  assets: Asset[];
  styleReferences: string[]; // List of base64 images that define the style for this tab
}

export enum WorkflowMode {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING'
}
