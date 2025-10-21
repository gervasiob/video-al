'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getMockProject } from '@/lib/mock-data';
import { User, Shuffle, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function SpeakersPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Identified Speakers</CardTitle>
          <CardDescription>
            We&apos;ve detected {project.speakers.length} speakers in your video. Please review, rename, or merge them as needed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {project.speakers.map((speaker) => (
              <Card key={speaker.id} className="overflow-hidden">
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
                <CardContent className="p-4 flex items-center justify-end gap-2">
                    <Button variant="outline" size="sm">
                        <Shuffle className="h-4 w-4 mr-2" />
                        Merge
                    </Button>
                    <Button variant="destructive" size="icon" className='h-9 w-9'>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button variant="outline">Re-run Diarization</Button>
        <Link href={`/dashboard/projects/${params.projectId}/transcript`}>
          <Button>Confirm Speakers & Continue</Button>
        </Link>
      </div>
    </div>
  );
}
