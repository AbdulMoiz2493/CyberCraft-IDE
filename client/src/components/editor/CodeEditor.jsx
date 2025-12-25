import Editor from '@monaco-editor/react';
import { getLanguageFromFile } from '@/lib/utils';

const CodeEditor = ({ file, content, onChange, theme }) => {
  const language = getLanguageFromFile(file.name);

  const handleEditorMount = (editor, monaco) => {
    // Configure editor settings
    editor.updateOptions({
      fontSize: 14,
      fontFamily: "'JetBrains Mono', monospace",
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      wordWrap: 'on',
      automaticLayout: true,
      tabSize: 2,
      lineNumbers: 'on',
      renderWhitespace: 'selection',
      bracketPairColorization: { enabled: true },
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      smoothScrolling: true,
    });

    // Add custom keybindings
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      // Save is handled by parent component
    });
  };

  return (
    <Editor
      height="100%"
      language={language}
      value={content}
      theme={theme === 'dark' ? 'vs-dark' : 'light'}
      onChange={(value) => onChange(value || '')}
      onMount={handleEditorMount}
      options={{
        fontSize: 14,
        fontFamily: "'JetBrains Mono', monospace",
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        automaticLayout: true,
        tabSize: 2,
        lineNumbers: 'on',
        renderWhitespace: 'selection',
        bracketPairColorization: { enabled: true },
      }}
    />
  );
};

export default CodeEditor;
