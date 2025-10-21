'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UploadCloud, Link as LinkIcon } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import Link from 'next/link';

export default function NewProjectPage() {
  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Create a New Project</CardTitle>
          <CardDescription>Upload a video or provide a YouTube link to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <form>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="name">Project Title</Label>
                <Input id="name" placeholder="e.g., Q3 Marketing Report" />
              </div>
              <Tabs defaultValue="upload" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upload">
                    <UploadCloud className="mr-2 h-4 w-4" />
                    Upload Video
                  </TabsTrigger>
                  <TabsTrigger value="youtube">
                    <LinkIcon className="mr-2 h-4 w-4" />
                    YouTube URL
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="upload">
                  <div className="mt-4 flex justify-center rounded-lg border border-dashed border-border px-6 py-10">
                    <div className="text-center">
                      <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                      <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                        <Label
                          htmlFor="file-upload"
                          className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80"
                        >
                          <span>Upload a file</span>
                          <Input id="file-upload" name="file-upload" type="file" className="sr-only" />
                        </Label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs leading-5 text-muted-foreground">MP4, MOV, WEBM up to 1GB</p>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="youtube">
                  <div className="mt-4 flex flex-col space-y-1.5">
                    <Label htmlFor="youtube-url">YouTube Video URL</Label>
                    <Input id="youtube-url" placeholder="https://www.youtube.com/watch?v=..." />
                  </div>
                </TabsContent>
              </Tabs>
              <div className="flex items-center space-x-2 mt-4">
                <Checkbox id="rights" />
                <Label htmlFor="rights" className="text-sm font-normal">
                  I have the rights to use this video for processing.
                </Label>
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-end">
            <Link href="/dashboard/projects/proj_123/speakers">
                <Button>Create Project</Button>
            </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
