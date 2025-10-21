# **App Name**: Video Alchemist

## Core Features:

- Video Upload and YouTube Integration: Allow users to upload videos or paste YouTube URLs. Store the video in Cloud Storage.
- Speaker Diarization: Automatically detect and identify different speakers in the video.
- Transcription and Translation: Transcribe the audio per speaker and translate it to selected languages. Let users manually correct any errors.
- Voice Cloning Management: Conditionally allow users to train a voice model based on project and environment configuration. Use text-to-speech to convert the translated text into the cloned voice.
- Audio Replacement and Mixing: Replace original audio with translated audio, mix in background ambience (optional).
- Video Rendering and Download: Render the final video, generating an mp4 video file and .vtt subtitle files for download.
- Consent management Tool: Based on environment variables, enforce consent for voice cloning.  Enable voice cloning without consent only in development environments, but add controls in production environment.

## Style Guidelines:

- Primary color: Deep violet (#9466FF) to convey expertise and artistry in video transformation.
- Background color: Light gray (#F0F2F5), almost white, for a clean professional aesthetic.
- Accent color: Turquoise (#42D9C8) for interactive elements and highlights.
- Body font: 'PT Sans' a modern and friendly sans-serif for user interface and informational text
- Headline font: 'Playfair' a stylish serif font similar to Didot, for titles
- Minimalist line icons, related to video processing, audio waves, and translation symbols.
- Clean, card-based layout for projects. Each step (upload, diarize, translate, render) is a card.