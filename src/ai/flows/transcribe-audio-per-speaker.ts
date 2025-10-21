'use server';
/**
 * @fileOverview A flow that transcribes audio from each speaker in a video.
 *
 * - transcribeAudioPerSpeaker - A function that handles the audio transcription process.
 * - TranscribeAudioPerSpeakerInput - The input type for the transcribeAudioPerSpeaker function.
 * - TranscribeAudioPerSpeakerOutput - The return type for the transcribeAudioPerSpeaker function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranscribeAudioPerSpeakerInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The audio data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  speakerId: z.string().describe('The ID of the speaker.'),
  projectId: z.string().describe('The ID of the project.'),
  sourceLangConfirmed: z.string().optional().describe('The confirmed source language of the audio.'),
});
export type TranscribeAudioPerSpeakerInput = z.infer<typeof TranscribeAudioPerSpeakerInputSchema>;

const TranscriptionSegmentSchema = z.object({
  startTime: z.number().describe('The start time of the segment in seconds.'),
  endTime: z.number().describe('The end time of the segment in seconds.'),
  text: z.string().describe('The transcribed text of the segment.'),
});

const TranscribeAudioPerSpeakerOutputSchema = z.object({
  segments: z.array(TranscriptionSegmentSchema).describe('The transcribed segments of the audio.'),
});
export type TranscribeAudioPerSpeakerOutput = z.infer<typeof TranscribeAudioPerSpeakerOutputSchema>;

export async function transcribeAudioPerSpeaker(input: TranscribeAudioPerSpeakerInput): Promise<TranscribeAudioPerSpeakerOutput> {
  return transcribeAudioPerSpeakerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transcribeAudioPerSpeakerPrompt',
  input: {schema: TranscribeAudioPerSpeakerInputSchema},
  output: {schema: TranscribeAudioPerSpeakerOutputSchema},
  prompt: `You are an expert transcriptionist specializing in transcribing audio segments from different speakers.

You will use the audio data to generate transcription segments for the speaker. You will provide the start time, end time, and transcribed text for each segment.

Audio: {{media url=audioDataUri}}
Speaker ID: {{{speakerId}}}
Project ID: {{{projectId}}}

Segments should be in chronological order.

Output format:
{
  "segments": [
    {
      "startTime": 0.0,
      "endTime": 5.0,
      "text": "This is the first segment."
    },
    {
      "startTime": 5.0,
      "endTime": 10.0,
      "text": "This is the second segment."
    }
  ]
}
`,
});

const transcribeAudioPerSpeakerFlow = ai.defineFlow(
  {
    name: 'transcribeAudioPerSpeakerFlow',
    inputSchema: TranscribeAudioPerSpeakerInputSchema,
    outputSchema: TranscribeAudioPerSpeakerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
