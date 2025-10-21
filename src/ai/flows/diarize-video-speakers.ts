// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview Identifies speakers in a video using a Genkit flow.
 *
 * - `diarizeVideoSpeakers`:  Function to start speaker diarization.
 * - `DiarizeVideoSpeakersInput`: Input type for `diarizeVideoSpeakers`.
 * - `DiarizeVideoSpeakersOutput`: Output type for `diarizeVideoSpeakers`.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiarizeVideoSpeakersInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'The audio extracted from the video, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});

export type DiarizeVideoSpeakersInput = z.infer<typeof DiarizeVideoSpeakersInputSchema>;

const DiarizeVideoSpeakersOutputSchema = z.object({
  speakers: z
    .array(
      z.object({
        id: z.string().describe('Unique identifier for the speaker.'),
        name: z.string().describe('The name of the speaker.'),
      })
    )
    .describe('List of speakers identified in the video.'),
});

export type DiarizeVideoSpeakersOutput = z.infer<typeof DiarizeVideoSpeakersOutputSchema>;

export async function diarizeVideoSpeakers(
  input: DiarizeVideoSpeakersInput
): Promise<DiarizeVideoSpeakersOutput> {
  return diarizeVideoSpeakersFlow(input);
}

const diarizeVideoSpeakersPrompt = ai.definePrompt({
  name: 'diarizeVideoSpeakersPrompt',
  input: {schema: DiarizeVideoSpeakersInputSchema},
  output: {schema: DiarizeVideoSpeakersOutputSchema},
  prompt: `You are an AI expert in analyzing audio to identify different speakers.
  Given the audio data, identify the different speakers and return a list of speakers with their IDs and names.

  Audio data: {{media url=audioDataUri}}`,
});

const diarizeVideoSpeakersFlow = ai.defineFlow(
  {
    name: 'diarizeVideoSpeakersFlow',
    inputSchema: DiarizeVideoSpeakersInputSchema,
    outputSchema: DiarizeVideoSpeakersOutputSchema,
  },
  async input => {
    const {output} = await diarizeVideoSpeakersPrompt(input);
    return output!;
  }
);
