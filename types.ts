
export enum AppView {
  CHAT = 'CHAT',
  IMAGE_STUDIO = 'IMAGE_STUDIO',
  TASKS = 'TASKS'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  type?: 'text' | 'image' | 'email_draft' | 'schedule';
  imageData?: string;
  emailDetails?: {
    to: string;
    subject: string;
    body: string;
  };
  taskDetails?: {
    title: string;
    time: string;
  };
}

export interface Task {
  id: string;
  title: string;
  time: string;
  completed: boolean;
}

export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface ImageGenerationParams {
  prompt: string;
  size: ImageSize;
  aspectRatio: AspectRatio;
}
