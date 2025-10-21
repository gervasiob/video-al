'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { languages } from '@/lib/mock-data';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import type { Project, TranscriptionSegment } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { LoaderCircle, Mic } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { extractAudioFromYoutube } from '@/ai/flows/extractAudioFromYoutube';
import { transcribeAudioPerSpeaker } from '@/ai/flows/transcribe-audio-per-speaker';
import { v4 as uuidv4 } from 'uuid';

// This is a placeholder for a real audio file that would be extracted from the video
const MOCK_AUDIO_URI = "data:audio/mp3;base64,SUQzBAAAAAAB9AMAAAAAAA";

function formatTime(seconds: number) {
  const
    mins = Math.floor(seconds / 60).toString().padStart(2, '0'),
    secs = Math.floor(seconds % 60).toString().padStart(2, '0'),
    ms = Math.round((seconds - Math.floor(seconds)) * 1000).toString().padStart(3, '0');
  return `${mins}:${secs}.${ms}`;
}

export default function TranscriptClientPage({ projectId }: { projectId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isTranscribing, setIsTranscribing] = useState(false);

  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading } = useDoc<Project>(projectRef);

  const handleTranscription = async () => {
    if (!projectRef || !project || project.speakers.length === 0) return;

    setIsTranscribing(true);
    let audioUri = MOCK_AUDIO_URI;

    try {
        if (project.sourceType === 'youtube' && project.youtubeUrl) {
            toast({ title: "Extracting audio..." });
            const audioResult = await extractAudioFromYoutube({ youtubeUrl: project.youtubeUrl });
            audioUri = audioResult.audioDataUri;
        }

        toast({ title: "Starting transcription...", description: "This might take several minutes depending on the video length." });

        let allSegments: TranscriptionSegment[] = [];

        for (const speaker of project.speakers) {
            toast({ title: `Transcribing for ${speaker.displayName}...` });
            const result = await transcribeAudioPerSpeaker({
                audioDataUri: audioUri,
                speakerId: speaker.id,
                projectId: projectId,
            });

            const speakerSegments = result.segments.map(s => ({
                ...s,
                id: uuidv4(),
                speakerId: speaker.id,
            }));
            allSegments.push(...speakerSegments);
        }
        
        // Sort segments by start time
        allSegments.sort((a, b) => a.startTime - b.startTime);

        await updateDoc(projectRef, {
            transcription: allSegments,
            status: 'transcribing',
        });

        toast({ title: "Transcription Complete!", description: "The video has been successfully transcribed." });

    } catch (error) {
        console.error("Error during transcription:", error);
        toast({
            variant: "destructive",
            title: "Transcription Failed",
            description: "Could not transcribe the audio. Please try again.",
        });
    } finally {
        setIsTranscribing(false);
    }
  };


  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-5 w-1/2" />
            </CardHeader>
            <CardContent>
                <div className="flex gap-4 mb-6">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                </div>
                 <div className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
  }

  if (!project) {
    return <div>Project not found.</div>;
  }
  
  const getSpeaker = (speakerId: string) => project.speakers.find(s => s.id === speakerId);

  const transcription = project.transcription || [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transcription</CardTitle>
              <CardDescription>
                {transcription.length > 0 
                    ? "Review and edit the generated transcript. You can also correct the source language."
                    : "Generate a transcript from your video's audio."
                }
              </CardDescription>
            </div>
            {transcription.length > 0 && (
                <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">Source Language</span>
                <Select defaultValue={project.sourceLangDetected || 'en-US'}>
                    <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                    {languages.map(lang => (
                        <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {transcription.length > 0 ? (
            transcription.map((segment) => {
                const speaker = getSpeaker(segment.speakerId);
                return (
                <div key={segment.id} className="flex gap-4">
                    <Avatar className="h-10 w-10 border">
                    <AvatarImage src={speaker?.avatarUrl} alt={speaker?.displayName} />
                    <AvatarFallback>{speaker?.displayName?.charAt(0) || '?'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="font-bold text-sm">{speaker?.displayName}</div>
                        <div className="text-xs font-mono text-muted-foreground">
                        {formatTime(segment.startTime)} &rarr; {formatTime(segment.endTime)}
                        </div>
                    </div>
                    <Textarea defaultValue={segment.text} className="w-full" rows={3} />
                    </div>
                </div>
                );
            })
          ) : (
             <div className="text-center py-16 border-dashed border-2 rounded-lg">
                <Mic className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-medium">No Transcription Available</h3>
                <p className="mt-1 text-sm text-muted-foreground">Run the transcription process to generate text from your video.</p>
                <div className="mt-6">
                    <Button onClick={handleTranscription} disabled={isTranscribing || project.speakers.length === 0}>
                        {isTranscribing ? (
                            <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Transcribing...</>
                        ) : (
                            'Generate Transcript'
                        )}
                    </Button>
                     {project.speakers.length === 0 && <p className="text-xs text-muted-foreground mt-2">You must identify speakers before generating a transcript.</p>}
                </div>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        {transcription.length > 0 && <Button variant="outline">Save Changes</Button>}
        <Link href={`/dashboard/projects/${projectId}/translate`}>
          <Button disabled={transcription.length === 0}>Save & Continue</Button>
        </Link>
      </div>
    </div>
  );
}
