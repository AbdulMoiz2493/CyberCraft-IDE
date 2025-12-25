import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { getFileIcon } from '@/lib/utils';
import { cn } from '@/lib/utils';

const EditorTabs = ({ openFiles, activeFile, unsavedFiles, onSelect, onClose }) => {
  if (openFiles.length === 0) return null;

  return (
    <div className="h-9 border-b border-border bg-muted/30 shrink-0">
      <ScrollArea className="h-full">
        <div className="flex h-full">
          {openFiles.map((file) => (
            <div
              key={file.path}
              className={cn(
                'group flex items-center gap-2 px-3 h-full border-r border-border cursor-pointer hover:bg-accent/50 transition-colors',
                activeFile?.path === file.path && 'bg-background border-b-2 border-b-primary'
              )}
              onClick={() => onSelect(file)}
            >
              <span className="text-sm">{getFileIcon(file.name)}</span>
              <span className="text-sm whitespace-nowrap">
                {file.name}
                {unsavedFiles.has(file.path) && <span className="text-primary ml-1">●</span>}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose(file.path);
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};

export default EditorTabs;
