import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { getProject, getFileTree, readFile, saveFile } from '@/lib/api';
import Sidebar from '@/components/editor/Sidebar';
import FileExplorer from '@/components/editor/FileExplorer';
import EditorTabs from '@/components/editor/EditorTabs';
import CodeEditor from '@/components/editor/CodeEditor';
import Terminal from '@/components/editor/Terminal';
import AIChat from '@/components/editor/AIChat';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Files, Terminal as TerminalIcon, MessageSquare, Settings, Moon, Sun, Home, Play, Save, Download } from 'lucide-react';
import { toast } from 'sonner';

const EditorPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [project, setProject] = useState(null);
  const [fileTree, setFileTree] = useState([]);
  const [openFiles, setOpenFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [fileContents, setFileContents] = useState({});
  const [unsavedFiles, setUnsavedFiles] = useState(new Set());
  const [activePanel, setActivePanel] = useState('files');
  const [showTerminal, setShowTerminal] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProject();
  }, [projectId]);

  const loadProject = async () => {
    try {
      const [projectRes, treeRes] = await Promise.all([
        getProject(projectId),
        getFileTree(projectId)
      ]);
      setProject(projectRes.data);
      setFileTree(treeRes.data);
    } catch (error) {
      toast.error('Failed to load project');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const refreshFileTree = async () => {
    try {
      const res = await getFileTree(projectId);
      setFileTree(res.data);
    } catch (error) {
      console.error('Failed to refresh file tree');
    }
  };

  const openFile = async (file) => {
    if (file.type === 'folder') return;
    
    if (!openFiles.find((f) => f.path === file.path)) {
      setOpenFiles([...openFiles, file]);
    }
    setActiveFile(file);

    if (!fileContents[file.path]) {
      try {
        const res = await readFile(projectId, file.path);
        setFileContents((prev) => ({ ...prev, [file.path]: res.data.content }));
      } catch (error) {
        toast.error('Failed to open file');
      }
    }
  };

  const closeFile = (filePath) => {
    const newOpenFiles = openFiles.filter((f) => f.path !== filePath);
    setOpenFiles(newOpenFiles);
    if (activeFile?.path === filePath) {
      setActiveFile(newOpenFiles[newOpenFiles.length - 1] || null);
    }
    setUnsavedFiles((prev) => {
      const next = new Set(prev);
      next.delete(filePath);
      return next;
    });
  };

  const handleContentChange = (path, content) => {
    setFileContents((prev) => ({ ...prev, [path]: content }));
    setUnsavedFiles((prev) => new Set(prev).add(path));
  };

  const handleSave = useCallback(async () => {
    if (!activeFile) {
      toast.error('No file selected');
      return;
    }
    const content = fileContents[activeFile.path];
    if (content === undefined) {
      toast.error('File content not loaded');
      return;
    }
    try {
      await saveFile(projectId, {
        filePath: activeFile.path,
        content: content
      });
      setUnsavedFiles((prev) => {
        const next = new Set(prev);
        next.delete(activeFile.path);
        return next;
      });
      toast.success('File saved');
    } catch (error) {
      toast.error('Failed to save file');
    }
  }, [activeFile, fileContents, projectId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        e.stopPropagation();
        if (activeFile && fileContents[activeFile.path] !== undefined) {
          handleSave();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [handleSave, activeFile, fileContents]);

  const handleDownload = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/projects/${projectId}/download`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${project?.name || 'project'}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Project downloaded');
    } catch (error) {
      toast.error('Failed to download');
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading project...</div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="h-screen flex flex-col bg-background overflow-hidden">
        {/* Top Bar */}
        <header className="h-12 border-b border-border flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <Home className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center">
                <span className="text-white font-bold text-[10px]">CC</span>
              </div>
              <span className="font-medium">{project?.name}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleSave} disabled={!activeFile || !unsavedFiles.has(activeFile?.path)}>
                  <Save className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Save (Ctrl+S)</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={handleDownload}>
                  <Download className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Download Project</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={toggleTheme}>
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Toggle Theme</TooltipContent>
            </Tooltip>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Activity Bar */}
          <Sidebar activePanel={activePanel} setActivePanel={setActivePanel} showTerminal={showTerminal} setShowTerminal={setShowTerminal} />

          {/* Main Content */}
          <PanelGroup direction="horizontal" className="flex-1">
            {/* Side Panel */}
            {activePanel && (
              <>
                <Panel defaultSize={20} minSize={15} maxSize={40}>
                  <div className="h-full border-r border-border bg-sidebar">
                    {activePanel === 'files' && (
                      <FileExplorer
                        fileTree={fileTree}
                        projectId={projectId}
                        onFileSelect={openFile}
                        onRefresh={refreshFileTree}
                        activeFile={activeFile}
                      />
                    )}
                    {activePanel === 'ai' && (
                      <AIChat projectId={projectId} activeFile={activeFile} fileContent={activeFile ? fileContents[activeFile.path] : ''} />
                    )}
                  </div>
                </Panel>
                <PanelResizeHandle className="w-1 bg-border hover:bg-primary/50 transition-colors" />
              </>
            )}

            {/* Editor Area */}
            <Panel defaultSize={activePanel ? 80 : 100}>
              <PanelGroup direction="vertical">
                <Panel defaultSize={showTerminal ? 70 : 100}>
                  <div className="h-full flex flex-col">
                    <EditorTabs
                      openFiles={openFiles}
                      activeFile={activeFile}
                      unsavedFiles={unsavedFiles}
                      onSelect={setActiveFile}
                      onClose={closeFile}
                    />
                    <div className="flex-1">
                      {activeFile ? (
                        <CodeEditor
                          file={activeFile}
                          content={fileContents[activeFile.path] || ''}
                          onChange={(content) => handleContentChange(activeFile.path, content)}
                          theme={theme}
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center text-muted-foreground">
                          <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-xl bg-gradient-to-br from-primary/20 to-purple-600/20 flex items-center justify-center">
                              <Files className="h-8 w-8 text-primary" />
                            </div>
                            <p>Select a file to start editing</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </Panel>

                {showTerminal && (
                  <>
                    <PanelResizeHandle className="h-1 bg-border hover:bg-primary/50 transition-colors" />
                    <Panel defaultSize={30} minSize={15}>
                      <Terminal projectId={projectId} onClose={() => setShowTerminal(false)} />
                    </Panel>
                  </>
                )}
              </PanelGroup>
            </Panel>
          </PanelGroup>
        </div>
      </div>
    </TooltipProvider>
  );
};

export default EditorPage;
