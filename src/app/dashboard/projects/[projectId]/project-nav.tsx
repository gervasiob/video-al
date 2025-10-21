'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Users, Mic, Languages, Sparkles, Wand, Share2 } from 'lucide-react';

const steps = [
  { name: 'Speakers', href: 'speakers', icon: Users },
  { name: 'Transcript', href: 'transcript', icon: Mic },
  { name: 'Translate', href: 'translate', icon: Languages },
  { name: 'Voice Training', href: 'voice-training', icon: Sparkles },
  { name: 'Render', href: 'render', icon: Wand },
  { name: 'Share', href: 'share', icon: Share2 },
];

export function ProjectNav({ projectId }: { projectId: string }) {
  const pathname = usePathname();

  return (
    <nav className="flex items-center space-x-2 lg:space-x-4 border-b">
      {steps.map((step) => {
        const href = `/dashboard/projects/${projectId}/${step.href}`;
        const isActive = pathname.endsWith(step.href);
        return (
          <Link key={step.name} href={href}>
            <Button
              variant="ghost"
              className={cn(
                'flex items-center gap-2 px-3 py-5 h-auto justify-start font-medium text-muted-foreground hover:text-primary',
                isActive && 'text-primary border-b-2 border-primary rounded-none'
              )}
            >
              <step.icon className="h-5 w-5" />
              {step.name}
            </Button>
          </Link>
        );
      })}
    </nav>
  );
}
