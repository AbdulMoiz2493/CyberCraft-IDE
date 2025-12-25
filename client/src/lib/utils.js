import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const getFileIcon = (filename) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  const icons = {
    js: '📜', jsx: '⚛️', ts: '📘', tsx: '⚛️',
    json: '📋', html: '🌐', css: '🎨', scss: '🎨',
    md: '📝', py: '🐍', java: '☕', go: '🔵',
    rs: '🦀', cpp: '⚙️', c: '⚙️', h: '📎',
    sql: '🗃️', yml: '⚙️', yaml: '⚙️', xml: '📄',
    svg: '🖼️', png: '🖼️', jpg: '🖼️', gif: '🖼️',
    env: '🔐', gitignore: '📁', dockerfile: '🐳',
  };
  return icons[ext] || '📄';
};

export const getLanguageFromFile = (filename) => {
  const ext = filename.split('.').pop()?.toLowerCase();
  const languages = {
    js: 'javascript', jsx: 'javascript', ts: 'typescript', tsx: 'typescript',
    json: 'json', html: 'html', css: 'css', scss: 'scss',
    md: 'markdown', py: 'python', java: 'java', go: 'go',
    rs: 'rust', cpp: 'cpp', c: 'c', h: 'c',
    sql: 'sql', yml: 'yaml', yaml: 'yaml', xml: 'xml',
  };
  return languages[ext] || 'plaintext';
};
