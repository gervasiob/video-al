'use server';

/**
 * @fileOverview This file defines the generateTranslatedAudio flow, which generates translated audio using text-to-speech for each speaker.
 *
 * - generateTranslatedAudio - A function that generates translated audio for a project.
 * - GenerateTranslatedAudioInput - The input type for the generateTranslatedAudio function.
 * - GenerateTranslatedAudioOutput - The return type for the generateTranslatedAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateTranslatedAudioInputSchema = z.object({
  projectId: z.string().describe('The ID of the project.'),
  speakerId: z.string().describe('The ID of the speaker.'),
  language: z.string().describe('The target language code (e.g., \'es\').'),
  translatedText: z.string().describe('The translated text for the speaker in the target language.'),
  useCustomVoice: z.boolean().describe('Whether to use a custom voice model if available.'),
  voiceName: z.string().optional().describe('The voice name to use for TTS if useCustomVoice is false.'),
});

export type GenerateTranslatedAudioInput = z.infer<typeof GenerateTranslatedAudioInputSchema>;

const GenerateTranslatedAudioOutputSchema = z.object({
  audioDataUri: z.string().describe('The audio data URI in WAV format.'),
});

export type GenerateTranslatedAudioOutput = z.infer<typeof GenerateTranslatedAudioOutputSchema>;

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

export async function generateTranslatedAudio(
  input: GenerateTranslatedAudioInput
): Promise<GenerateTranslatedAudioOutput> {
  return generateTranslatedAudioFlow(input);
}

const generateTranslatedAudioFlow = ai.defineFlow(
  {
    name: 'generateTranslatedAudioFlow',
    inputSchema: GenerateTranslatedAudioInputSchema,
    outputSchema: GenerateTranslatedAudioOutputSchema,
  },
  async input => {
    const {
      language,
      translatedText,
      useCustomVoice,
      voiceName,
    } = input;

    const model = 'googleai/gemini-2.5-flash-preview-tts';

    const config: any = {
      responseModalities: ['AUDIO'],
    };

    if (!useCustomVoice) {
      config.speechConfig = {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: voiceName || 'Algenib',
          },
        },
      };
    }

    const {media} = await ai.generate({
      model: model,
      config: config,
      prompt: translatedText,
    });

    if (!media) {
      throw new Error('No media returned from TTS generation.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const wavDataUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {audioDataUri: wavDataUri};
  }
);
