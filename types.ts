export interface PromptParts {
  subject: string;
  action: string;
  style: string;
  lighting: string;
  composition: string;
}

export interface HistoryItem {
  id: string;
  parts: PromptParts;
  fullPrompt: string;
  timestamp: number;
  imageUrl?: string;
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  LOADING_TEXT = 'LOADING_TEXT',
  LOADING_IMAGE = 'LOADING_IMAGE',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export const EMPTY_PROMPT_PARTS: PromptParts = {
  subject: '',
  action: '',
  style: '',
  lighting: '',
  composition: '',
};
