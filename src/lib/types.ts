import type { Timestamp } from 'firebase/firestore';

export type ProjectStatus =
  | 'idle'
  | 'uploading'
  | 'diarizing'
  | 'transcribing'
  | 'translating'
  | 'voice_training'
  | 'rendering'
  | 'ready'
  | 'error';

export type Speaker = {
  id: string;
  displayName: string;
  avatarUrl?: string;
  mergedFrom?: string[];
  voiceModelStatus: 'none' | 'training' | 'ready' | 'error';
  consent: boolean;
};

export type TranscriptionSegment = {
  id: string;
  speakerId: string;
  startTime: number;
  endTime: number;
  text: string;
};

export type Project = {
  id: string;
  userId: string;
  title: string;
  sourceType: 'youtube' | 'upload';
  youtubeUrl?: string;
  sourceVideoPath?: string;
  status: ProjectStatus;
  sourceLangDetected: string;
  sourceLangConfirmed?: string;
  targetLangs: string[];
  hasRights: boolean;
  requireConsent: boolean;
  createdAt: Date | Timestamp;
  updatedAt: Date | Timestamp;
  speakers: Speaker[];
  transcription?: TranscriptionSegment[];
};
