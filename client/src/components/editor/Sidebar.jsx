import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Files, Terminal, MessageSquare, Search, GitBranch, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const Sidebar = ({ activePanel, setActivePanel, showTerminal, setShowTerminal }) => {
  const items = [
    { id: 'files', icon: Files, label: 'Explorer' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'ai', icon: MessageSquare, label: 'AI Chat' },
  ];

  return (
    <div className="w-12 border-r border-border bg-sidebar flex flex-col items-center py-2 shrink-0">
      {items.map((item) => (
        <Tooltip key={item.id}>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                'w-10 h-10 mb-1',
                activePanel === item.id && 'bg-accent text-accent-foreground border-l-2 border-primary rounded-none'
              )}
              onClick={() => setActivePanel(activePanel === item.id ? null : item.id)}
            >
              <item.icon className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">{item.label}</TooltipContent>
        </Tooltip>
      ))}

      <div className="flex-1" />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn('w-10 h-10', showTerminal && 'bg-accent')}
            onClick={() => setShowTerminal(!showTerminal)}
          >
            <Terminal className="h-5 w-5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right">Terminal</TooltipContent>
      </Tooltip>
    </div>
  );
};

export default Sidebar;
