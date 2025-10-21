import { config } from 'dotenv';
config();

import '@/ai/flows/transcribe-audio-per-speaker.ts';
import '@/ai/flows/generate-translated-audio.ts';
import '@/ai/flows/diarize-video-speakers.ts';
import '@/ai/flows/translate-transcriptions.ts';
import '@/ai/flows/extractAudioFromYoutube.ts';
