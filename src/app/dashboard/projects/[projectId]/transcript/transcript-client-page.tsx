'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { languages } from '@/lib/mock-data';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import type { Project } from '@/lib/types';

function formatTime(seconds: number) {
  const
    mins = Math.floor(seconds / 60).toString().padStart(2, '0'),
    secs = Math.floor(seconds % 60).toString().padStart(3, '0'), // Corrected to pad 3 for ms
    ms = Math.round((seconds - Math.floor(seconds)) * 1000).toString().padStart(3, '0');
  return `${mins}:${secs.slice(0,2)}.${ms}`;
}

export default function TranscriptClientPage({ project }: { project: Project }) {

  if (!project || !project.transcription) {
    return <div>Project or transcription not found</div>;
  }

  const getSpeaker = (speakerId: string) => project.speakers.find(s => s.id === speakerId);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transcription</CardTitle>
              <CardDescription>Review and edit the generated transcript. You can also correct the source language.</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Source Language</span>
              <Select defaultValue={project.sourceLangDetected}>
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
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {project.transcription.map((segment) => {
            const speaker = getSpeaker(segment.speakerId);
            return (
              <div key={segment.id} className="flex gap-4">
                <Avatar className="h-10 w-10 border">
                  <AvatarImage src={speaker?.avatarUrl} alt={speaker?.displayName} />
                  <AvatarFallback>{speaker?.displayName.charAt(0)}</AvatarFallback>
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
          })}
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button variant="outline">Save Changes</Button>
        <Link href={`/dashboard/projects/${project.id}/translate`}>
          <Button>Save & Continue</Button>
        </Link>
      </div>
    </div>
  );
}
