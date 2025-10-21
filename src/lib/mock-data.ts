import type { Project } from './types';

const now = new Date();

export const mockSpeakers = [
  {
    id: 'spk_1',
    displayName: 'Speaker 1',
    avatarUrl: 'https://picsum.photos/seed/speaker1/100/100',
    voiceModelStatus: 'ready' as const,
    consent: true,
  },
  {
    id: 'spk_2',
    displayName: 'Speaker 2',
    avatarUrl: 'https://picsum.photos/seed/speaker2/100/100',
    voiceModelStatus: 'none' as const,
    consent: false,
  },
  {
    id: 'spk_3',
    displayName: 'Speaker 3',
    avatarUrl: 'https://picsum.photos/seed/speaker3/100/100',
    voiceModelStatus: 'training' as const,
    consent: true,
  },
];

export const mockTranscription = [
  {
    id: 'seg_1',
    speakerId: 'spk_1',
    startTime: 0.5,
    endTime: 4.2,
    text: "Hello everyone, and welcome to today's presentation on the future of artificial intelligence.",
  },
  {
    id: 'seg_2',
    speakerId: 'spk_2',
    startTime: 4.8,
    endTime: 8.5,
    text: "Thanks for the introduction. I'm excited to talk about recent breakthroughs in machine learning.",
  },
  {
    id: 'seg_3',
    speakerId: 'spk_1',
    startTime: 9.1,
    endTime: 13.0,
    text: "Indeed. One of the most fascinating areas is generative models, which is what we'll focus on.",
  },
  {
    id: 'seg_4',
    speakerId: 'spk_2',
    startTime: 13.5,
    endTime: 17.8,
    text: "Exactly. These models can create entirely new content, from text and images to audio and video.",
  },
];

export const mockProjects: Project[] = [
  {
    id: 'proj_123',
    title: 'AI Conference Keynote 2024',
    sourceType: 'youtube',
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    status: 'ready',
    sourceLangDetected: 'en-US',
    targetLangs: ['es', 'fr', 'de'],
    hasRights: true,
    requireConsent: true,
    createdAt: new Date(now.setDate(now.getDate() - 5)),
    updatedAt: new Date(now.setDate(now.getDate() - 1)),
    speakers: mockSpeakers,
    transcription: mockTranscription,
  },
  {
    id: 'proj_456',
    title: 'Product Demo Video',
    sourceType: 'upload',
    status: 'rendering',
    sourceLangDetected: 'en-US',
    targetLangs: ['ja'],
    hasRights: true,
    requireConsent: false,
    createdAt: new Date(now.setDate(now.getDate() - 10)),
    updatedAt: new Date(),
    speakers: mockSpeakers.slice(0, 1),
    transcription: mockTranscription.filter(t => t.speakerId === 'spk_1'),
  },
  {
    id: 'proj_789',
    title: 'Marketing Campaign Pitch',
    sourceType: 'upload',
    status: 'translating',
    sourceLangDetected: 'en-US',
    targetLangs: [],
    hasRights: true,
    requireConsent: true,
    createdAt: new Date(now.setDate(now.getDate() - 15)),
    updatedAt: new Date(now.setDate(now.getDate() - 2)),
    speakers: mockSpeakers.slice(0, 2),
    transcription: mockTranscription.slice(0, 2),
  },
    {
    id: 'proj_abc',
    title: 'Weekly Team Sync',
    sourceType: 'upload',
    status: 'diarizing',
    sourceLangDetected: '',
    targetLangs: [],
    hasRights: true,
    requireConsent: false,
    createdAt: new Date(now.setDate(now.getDate() - 2)),
    updatedAt: new Date(now.setDate(now.getDate() - 2)),
    speakers: [],
  },
  {
    id: 'proj_def',
    title: 'Investor Update Q2',
    sourceType: 'youtube',
    status: 'error',
    sourceLangDetected: 'en-US',
    targetLangs: ['es'],
    hasRights: true,
    requireConsent: true,
    createdAt: new Date(now.setDate(now.getDate() - 30)),
    updatedAt: new Date(now.setDate(now.getDate() - 28)),
    speakers: [],
  },
];

export const getMockProject = (id: string) => mockProjects.find(p => p.id === id);

export const languages = [
    { value: "en-US", label: "English (United States)" },
    { value: "es-ES", label: "Spanish (Spain)" },
    { value: "fr-FR", label: "French (France)" },
    { value: "de-DE", label: "German (Germany)" },
    { value: "it-IT", label: "Italian (Italy)" },
    { value: "pt-BR", label: "Portuguese (Brazil)" },
    { value: "ja-JP", label: "Japanese (Japan)" },
    { value: "ko-KR", label: "Korean (South Korea)" },
    { value: "zh-CN", label: "Chinese (Mandarin, Simplified)" },
    { value: "hi-IN", label: "Hindi (India)" },
    { value: "ar-SA", label: "Arabic (Saudi Arabia)" },
    { value: "ru-RU", label: "Russian (Russia)" },
];
