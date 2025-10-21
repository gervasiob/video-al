'use client';

import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import type { Project, Speaker } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Shuffle, Trash2, LoaderCircle, Youtube } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { diarizeVideoSpeakers } from '@/ai/flows/diarize-video-speakers';
import { extractAudioFromYoutube } from '@/ai/flows/extractAudioFromYoutube';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

// This is a placeholder for a real audio file that would be extracted from the video
const MOCK_AUDIO_URI = "data:audio/mp3;base64,SUQzBAAAAAAB9AMAAAAAAA";


export default function SpeakersClientPage({ projectId }: { projectId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isDiarizing, setIsDiarizing] = useState(false);
  const { toast } = useToast();

  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading } = useDoc<Project>(projectRef);

  const handleDiarization = async () => {
    if (!projectRef || !project) return;
    setIsDiarizing(true);
    let audioUri = MOCK_AUDIO_URI;

    try {
      if (project.sourceType === 'youtube' && project.youtubeUrl) {
          toast({
              title: "Extracting audio from YouTube...",
              description: "This may take a moment. Please wait.",
          });
          const audioResult = await extractAudioFromYoutube({ youtubeUrl: project.youtubeUrl });
          audioUri = audioResult.audioDataUri;
      }
      
      toast({
          title: "Identifying speakers...",
          description: "This may take a few moments. Please wait.",
      });

      const result = await diarizeVideoSpeakers({
          audioDataUri: audioUri
      });

      const newSpeakers: Speaker[] = result.speakers.map((s, index) => ({
          id: s.id,
          displayName: `Speaker ${index + 1}`,
          voiceModelStatus: 'none',
          consent: false,
      }));
      
      await updateDoc(projectRef, { 
          speakers: newSpeakers,
          status: 'diarizing' 
      });

      toast({
          title: "Success!",
          description: `Found ${newSpeakers.length} speakers in the video.`,
      });

    } catch (error) {
        console.error("Error during diarization:", error);
        toast({
            variant: "destructive",
            title: "Diarization Failed",
            description: "Could not identify speakers. Please try again.",
        });
    } finally {
        setIsDiarizing(false);
    }
  };

  if (isLoading) {
    return (
       <Card>
        <CardHeader>
          <Skeleton className="h-7 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </CardHeader>
        <CardContent>
            <div className="text-center py-16 border-dashed border-2 rounded-lg">
                <LoaderCircle className="mx-auto h-12 w-12 text-muted-foreground animate-spin" />
                <h3 className="mt-4 text-lg font-medium">Loading Project...</h3>
                <p className="mt-1 text-sm text-muted-foreground">Please wait while we fetch your project details.</p>
            </div>
        </CardContent>
      </Card>
    )
  }

  if (!project) {
    return <div>Project not found.</div>
  }

  const speakers = project.speakers || [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Identified Speakers</CardTitle>
          <CardDescription>
            {speakers.length > 0 
              ? `We've detected ${speakers.length} speakers. Review, rename, or merge them as needed.`
              : `Run speaker identification to detect the different speakers in your video.`
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {speakers.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {speakers.map((speaker) => (
                <Card key={speaker.id} className="flex flex-col">
                  <CardHeader className="flex flex-row items-start bg-muted/50 gap-4">
                    <Avatar className="h-12 w-12 border">
                      <AvatarImage src={speaker.avatarUrl} alt={speaker.displayName} />
                      <AvatarFallback>
                        <User />
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid gap-1.5 flex-1">
                       <Input className="text-lg font-semibold" defaultValue={speaker.displayName} />
                       <p className="text-xs text-muted-foreground">ID: {speaker.id}</p>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 flex-1 space-y-3">
                      <p className="text-sm font-semibold text-muted-foreground">First Appearance</p>
                      <div className="text-sm text-muted-foreground italic p-3 bg-muted/50 rounded-md">
                        First text fragment will appear here once transcription is complete.
                      </div>
                  </CardContent>
                   <CardFooter className="p-4 flex items-center justify-end gap-2 bg-muted/50 border-t">
                      <Button variant="outline" size="sm" disabled>
                          <Shuffle className="h-4 w-4 mr-2" />
                          Merge
                      </Button>
                      <Button variant="destructive" size="icon" className='h-9 w-9' disabled>
                          <Trash2 className="h-4 w-4" />
                      </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
             <div className="text-center py-16 border-dashed border-2 rounded-lg">
                {project.sourceType === 'youtube' ? <Youtube className="mx-auto h-12 w-12 text-muted-foreground" /> : <User className="mx-auto h-12 w-12 text-muted-foreground" />}
                <h3 className="mt-4 text-lg font-medium">No Speakers Identified Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">Click the button below to start identifying speakers from your video.</p>
                <div className="mt-6">
                    <Button onClick={handleDiarization} disabled={isDiarizing}>
                        {isDiarizing ? (
                            <><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Identifying...</>
                        ) : (
                            'Identify Speakers'
                        )}
                    </Button>
                </div>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={handleDiarization} disabled={isDiarizing || speakers.length === 0}>
            {isDiarizing ? 'Identifying...' : 'Re-run Identification'}
        </Button>
        <Link href={`/dashboard/projects/${project.id}/transcript`}>
          <Button disabled={speakers.length === 0}>Confirm Speakers & Continue</Button>
        </Link>
      </div>
    </div>
  );
}
