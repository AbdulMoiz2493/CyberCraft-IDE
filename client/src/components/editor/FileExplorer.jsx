import { useState } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ChevronRight, ChevronDown, File, Folder, FolderOpen, Plus, RefreshCw, Trash2, Edit } from 'lucide-react';
import { createFile, deleteFile as apiDeleteFile, renameFile } from '@/lib/api';
import { getFileIcon } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const FileTreeItem = ({ item, depth = 0, onSelect, activeFile, projectId, onRefresh }) => {
  const [expanded, setExpanded] = useState(false);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState('file');
  const [renameValue, setRenameValue] = useState(item.name);

  const isFolder = item.type === 'folder';
  const isActive = activeFile?.path === item.path;

  const handleClick = () => {
    if (isFolder) {
      setExpanded(!expanded);
    } else {
      onSelect(item);
    }
  };

  const handleCreate = async () => {
    if (!newItemName.trim()) return;
    try {
      const path = isFolder ? `${item.path}/${newItemName}` : newItemName;
      await createFile(projectId, { filePath: path, type: newItemType });
      onRefresh();
      setShowNewDialog(false);
      setNewItemName('');
      toast.success(`${newItemType === 'folder' ? 'Folder' : 'File'} created`);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create');
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Delete ${item.name}?`)) return;
    try {
      await apiDeleteFile(projectId, item.path);
      onRefresh();
      toast.success('Deleted');
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleRename = async () => {
    if (!renameValue.trim() || renameValue === item.name) {
      setShowRenameDialog(false);
      return;
    }
    try {
      const newPath = item.path.replace(item.name, renameValue);
      await renameFile(projectId, { oldPath: item.path, newPath });
      onRefresh();
      setShowRenameDialog(false);
      toast.success('Renamed');
    } catch (error) {
      toast.error('Failed to rename');
    }
  };

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger>
          <div
            className={cn(
              'flex items-center gap-1 px-2 py-1 cursor-pointer hover:bg-accent rounded-sm text-sm',
              isActive && 'bg-accent'
            )}
            style={{ paddingLeft: `${depth * 12 + 8}px` }}
            onClick={handleClick}
          >
            {isFolder ? (
              <>
                {expanded ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
                {expanded ? <FolderOpen className="h-4 w-4 shrink-0 text-yellow-500" /> : <Folder className="h-4 w-4 shrink-0 text-yellow-500" />}
              </>
            ) : (
              <>
                <span className="w-4" />
                <span className="text-sm">{getFileIcon(item.name)}</span>
              </>
            )}
            <span className="truncate">{item.name}</span>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          {isFolder && (
            <>
              <ContextMenuItem onClick={() => { setNewItemType('file'); setShowNewDialog(true); }}>
                <Plus className="h-4 w-4 mr-2" /> New File
              </ContextMenuItem>
              <ContextMenuItem onClick={() => { setNewItemType('folder'); setShowNewDialog(true); }}>
                <Folder className="h-4 w-4 mr-2" /> New Folder
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}
          <ContextMenuItem onClick={() => { setRenameValue(item.name); setShowRenameDialog(true); }}>
            <Edit className="h-4 w-4 mr-2" /> Rename
          </ContextMenuItem>
          <ContextMenuItem onClick={handleDelete} className="text-destructive">
            <Trash2 className="h-4 w-4 mr-2" /> Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {isFolder && expanded && item.children?.map((child) => (
        <FileTreeItem
          key={child.path}
          item={child}
          depth={depth + 1}
          onSelect={onSelect}
          activeFile={activeFile}
          projectId={projectId}
          onRefresh={onRefresh}
        />
      ))}

      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New {newItemType === 'folder' ? 'Folder' : 'File'}</DialogTitle>
          </DialogHeader>
          <Input
            placeholder={newItemType === 'folder' ? 'folder-name' : 'filename.js'}
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewDialog(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename</DialogTitle>
          </DialogHeader>
          <Input
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRenameDialog(false)}>Cancel</Button>
            <Button onClick={handleRename}>Rename</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

const FileExplorer = ({ fileTree, projectId, onFileSelect, onRefresh, activeFile }) => {
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState('file');

  const handleCreateRoot = async () => {
    if (!newItemName.trim()) return;
    try {
      await createFile(projectId, { filePath: newItemName, type: newItemType });
      onRefresh();
      setShowNewDialog(false);
      setNewItemName('');
      toast.success(`${newItemType === 'folder' ? 'Folder' : 'File'} created`);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create');
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b border-border flex items-center justify-between">
        <span className="text-xs font-semibold uppercase text-muted-foreground">Explorer</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setNewItemType('file'); setShowNewDialog(true); }}>
            <Plus className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => { setNewItemType('folder'); setShowNewDialog(true); }}>
            <Folder className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onRefresh}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="py-2">
          {fileTree.map((item) => (
            <FileTreeItem
              key={item.path}
              item={item}
              onSelect={onFileSelect}
              activeFile={activeFile}
              projectId={projectId}
              onRefresh={onRefresh}
            />
          ))}
        </div>
      </ScrollArea>

      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New {newItemType === 'folder' ? 'Folder' : 'File'}</DialogTitle>
          </DialogHeader>
          <Input
            placeholder={newItemType === 'folder' ? 'folder-name' : 'filename.js'}
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreateRoot()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewDialog(false)}>Cancel</Button>
            <Button onClick={handleCreateRoot}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FileExplorer;
