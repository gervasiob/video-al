'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getMockProject } from '@/lib/mock-data';
import { Download, Copy, Film, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast"

export default function SharePage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);
  const { toast } = useToast();

  if (!project) {
    return <div>Project not found</div>;
  }

  const shareLink = `https://video-alchemist.app/share/${project.id}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareLink);
    toast({
      title: "Copied to clipboard!",
      description: "The shareable link has been copied.",
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Share Your Video</CardTitle>
          <CardDescription>
            Your video has been successfully rendered. Download it or share it with others.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center">
            <Film className="h-24 w-24 text-muted-foreground" />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
             <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base font-medium">Download</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                    <Button className="flex-1">
                        <Download className="mr-2 h-4 w-4" />
                        Video (MP4)
                    </Button>
                    <Button variant="outline" className="flex-1">
                        <FileText className="mr-2 h-4 w-4" />
                        Subtitles (VTT)
                    </Button>
                </CardContent>
             </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base font-medium">Share Link</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                    <Input readOnly value={shareLink} />
                    <Button variant="outline" size="icon" onClick={copyToClipboard}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </CardContent>
             </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
