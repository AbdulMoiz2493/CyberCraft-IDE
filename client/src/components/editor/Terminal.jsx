import { useState, useRef, useEffect } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Trash2, Play, Package, ChevronRight, Terminal as TerminalIcon } from 'lucide-react';
import { executeCommand, installDependencies } from '@/lib/api';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const Terminal = ({ projectId, onClose }) => {
  const [activeTab, setActiveTab] = useState('terminal');
  const [command, setCommand] = useState('');
  const [output, setOutput] = useState([
    { type: 'system', text: '╭─────────────────────────────────────────╮' },
    { type: 'system', text: '│  CyberCraft Terminal v1.0               │' },
    { type: 'system', text: '│  Type commands and press Enter to run   │' },
    { type: 'system', text: '╰─────────────────────────────────────────╯' },
    { type: 'info', text: '' },
  ]);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [running, setRunning] = useState(false);
  const [packages, setPackages] = useState('');
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [output]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [activeTab]);

  const runCommand = async () => {
    if (!command.trim() || running) return;

    const cmd = command.trim();
    setOutput((prev) => [...prev, { type: 'command', text: cmd }]);
    setHistory((prev) => [cmd, ...prev.slice(0, 49)]);
    setHistoryIndex(-1);
    setCommand('');
    setRunning(true);

    try {
      const res = await executeCommand(projectId, cmd);
      if (res.data.output) {
        const lines = res.data.output.split('\n');
        setOutput((prev) => [
          ...prev,
          ...lines.map((line) => ({
            type: res.data.success ? 'output' : 'error',
            text: line,
          })),
        ]);
      }
      if (res.data.success) {
        setOutput((prev) => [...prev, { type: 'success', text: `✓ Command completed (exit code: ${res.data.exitCode})` }]);
      } else {
        setOutput((prev) => [...prev, { type: 'error', text: `✗ Command failed (exit code: ${res.data.exitCode})` }]);
      }
    } catch (error) {
      setOutput((prev) => [...prev, { type: 'error', text: `Error: ${error.response?.data?.error || 'Command failed'}` }]);
    } finally {
      setRunning(false);
      setOutput((prev) => [...prev, { type: 'info', text: '' }]);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      runCommand();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setCommand(history[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCommand(history[newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCommand('');
      }
    } else if (e.key === 'c' && e.ctrlKey) {
      if (running) {
        setOutput((prev) => [...prev, { type: 'error', text: '^C' }]);
        setRunning(false);
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setOutput([]);
    }
  };

  const handleInstall = async () => {
    setRunning(true);
    const pkgs = packages.trim().split(/\s+/).filter(Boolean);
    const cmd = pkgs.length > 0 ? `npm install ${pkgs.join(' ')}` : 'npm install';
    setOutput((prev) => [...prev, { type: 'command', text: cmd }]);

    try {
      const res = await installDependencies(projectId, { packages: pkgs });
      const lines = res.data.output.split('\n');
      setOutput((prev) => [
        ...prev,
        ...lines.map((line) => ({ type: res.data.success ? 'output' : 'error', text: line })),
      ]);
      if (res.data.success) {
        toast.success('Dependencies installed');
        setPackages('');
        setOutput((prev) => [...prev, { type: 'success', text: '✓ Installation complete' }]);
      }
    } catch (error) {
      setOutput((prev) => [...prev, { type: 'error', text: `Error: ${error.response?.data?.error || 'Installation failed'}` }]);
    } finally {
      setRunning(false);
      setOutput((prev) => [...prev, { type: 'info', text: '' }]);
    }
  };

  const clearTerminal = () => {
    setOutput([{ type: 'info', text: 'Terminal cleared' }, { type: 'info', text: '' }]);
  };

  const quickCommands = [
    { label: 'npm install', cmd: 'npm install' },
    { label: 'npm run dev', cmd: 'npm run dev' },
    { label: 'npm start', cmd: 'npm start' },
    { label: 'npm test', cmd: 'npm test' },
    { label: 'npm run build', cmd: 'npm run build' },
    { label: 'node index.js', cmd: 'node index.js' },
  ];

  return (
    <div className="h-full flex flex-col bg-background border-t border-border">
      <div className="flex items-center justify-between px-2 py-1 border-b border-border bg-muted/30">
        <div className="flex items-center gap-2">
          <TerminalIcon className="h-4 w-4 text-muted-foreground" />
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="h-7 bg-transparent p-0">
              <TabsTrigger value="terminal" className="h-6 text-xs px-3 data-[state=active]:bg-background">
                Terminal
              </TabsTrigger>
              <TabsTrigger value="packages" className="h-6 text-xs px-3 data-[state=active]:bg-background">
                Packages
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={clearTerminal} title="Clear (Ctrl+L)">
            <Trash2 className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClose}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {activeTab === 'terminal' && (
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-950 dark:bg-slate-950">
          <ScrollArea className="flex-1" ref={scrollRef}>
            <div className="p-3 font-mono text-sm space-y-0.5 min-h-full">
              {output.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    'whitespace-pre-wrap break-all leading-relaxed',
                    line.type === 'command' && 'text-cyan-400',
                    line.type === 'output' && 'text-slate-300',
                    line.type === 'error' && 'text-red-400',
                    line.type === 'success' && 'text-green-400',
                    line.type === 'info' && 'text-slate-500',
                    line.type === 'system' && 'text-purple-400'
                  )}
                >
                  {line.type === 'command' && <span className="text-green-400 mr-2">❯</span>}
                  {line.text}
                </div>
              ))}
              {running && (
                <div className="text-yellow-400 flex items-center gap-2">
                  <span className="animate-pulse">●</span> Running...
                </div>
              )}
            </div>
          </ScrollArea>
          <div className="p-2 border-t border-slate-800 flex items-center gap-2 bg-slate-900">
            <ChevronRight className="h-4 w-4 text-green-400 shrink-0" />
            <Input
              ref={inputRef}
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter command..."
              className="flex-1 h-8 font-mono text-sm bg-transparent border-none focus-visible:ring-0 text-slate-200 placeholder:text-slate-600"
              disabled={running}
              autoComplete="off"
              spellCheck={false}
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={runCommand}
              disabled={running || !command.trim()}
              className="h-7 px-2 text-slate-400 hover:text-slate-200"
            >
              <Play className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {activeTab === 'packages' && (
        <div className="flex-1 p-4 overflow-auto">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Install Packages</label>
              <div className="flex gap-2">
                <Input
                  value={packages}
                  onChange={(e) => setPackages(e.target.value)}
                  placeholder="express axios lodash..."
                  className="flex-1"
                  disabled={running}
                  onKeyDown={(e) => e.key === 'Enter' && handleInstall()}
                />
                <Button onClick={handleInstall} disabled={running}>
                  <Package className="h-4 w-4 mr-2" />
                  {running ? 'Installing...' : 'Install'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Leave empty to install all dependencies from package.json
              </p>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Quick Commands</label>
              <div className="flex flex-wrap gap-2">
                {quickCommands.map((qc) => (
                  <Button
                    key={qc.cmd}
                    variant="outline"
                    size="sm"
                    className="text-xs"
                    onClick={() => {
                      setActiveTab('terminal');
                      setCommand(qc.cmd);
                      setTimeout(() => inputRef.current?.focus(), 100);
                    }}
                  >
                    {qc.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="text-xs text-muted-foreground space-y-1 pt-4 border-t">
              <p className="font-medium">Keyboard Shortcuts:</p>
              <p>↑/↓ - Navigate command history</p>
              <p>Ctrl+L - Clear terminal</p>
              <p>Ctrl+C - Cancel running command</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Terminal;
