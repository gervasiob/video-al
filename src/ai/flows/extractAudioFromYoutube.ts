'use server';

/**
 * @fileOverview A flow to extract audio from a YouTube video.
 *
 * - extractAudioFromYoutube - A function that handles audio extraction.
 * - ExtractAudioFromYoutubeInput - The input type for the function.
 * - ExtractAudioFromYoutubeOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import ytdl from 'ytdl-core';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import { PassThrough } from 'stream';

// Tell fluent-ffmpeg where to find the ffmpeg binary
if (ffmpegStatic) {
  ffmpeg.setFfmpegPath(ffmpegStatic);
}


const ExtractAudioFromYoutubeInputSchema = z.object({
  youtubeUrl: z.string().url().describe('The URL of the YouTube video.'),
});
export type ExtractAudioFromYoutubeInput = z.infer<typeof ExtractAudioFromYoutubeInputSchema>;

const ExtractAudioFromYoutubeOutputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      'The extracted audio as a data URI, including MIME type and Base64 encoding.'
    ),
});
export type ExtractAudioFromYoutubeOutput = z.infer<typeof ExtractAudioFromYoutubeOutputSchema>;

export async function extractAudioFromYoutube(
  input: ExtractAudioFromYoutubeInput
): Promise<ExtractAudioFromYoutubeOutput> {
  return extractAudioFromYoutubeFlow(input);
}

const extractAudioFromYoutubeFlow = ai.defineFlow(
  {
    name: 'extractAudioFromYoutubeFlow',
    inputSchema: ExtractAudioFromYoutubeInputSchema,
    outputSchema: ExtractAudioFromYoutubeOutputSchema,
  },
  async (input) => {
    console.log(`Starting audio extraction from: ${input.youtubeUrl}`);

    if (!ytdl.validateURL(input.youtubeUrl)) {
        throw new Error("Invalid YouTube URL");
    }

    const audioStream = ytdl(input.youtubeUrl, {
      quality: 'highestaudio',
      filter: 'audioonly',
    });

    const passThrough = new PassThrough();
    audioStream.pipe(passThrough);

    const chunks: Buffer[] = [];

    return new Promise((resolve, reject) => {
        const converter = ffmpeg(passThrough)
            .toFormat('mp3')
            .on('start', (commandLine) => {
                console.log('Ffmpeg started with command:', commandLine);
            })
            .on('error', (err) => {
                console.error('Error during ffmpeg conversion:', err);
                reject(err);
            })
            .on('end', () => {
                console.log('Ffmpeg conversion finished.');
                const audioBuffer = Buffer.concat(chunks);
                const audioDataUri = `data:audio/mp3;base64,${audioBuffer.toString('base64')}`;
                resolve({ audioDataUri });
            })
            .stream();

        converter.on('data', (chunk) => {
            chunks.push(chunk);
        });
    });
  }
);
