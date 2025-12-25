import { spawn } from 'child_process';
import path from 'path';
import Project from '../models/Project.js';

const terminals = new Map();

export const setupTerminalSocket = (io) => {
  const terminalNamespace = io.of('/terminal');

  terminalNamespace.on('connection', (socket) => {
    console.log('Terminal connected:', socket.id);

    socket.on('start', async ({ projectId, userId }) => {
      try {
        const project = await Project.findOne({ _id: projectId, user: userId });
        if (!project) {
          socket.emit('error', { message: 'Project not found' });
          return;
        }

        const isWindows = process.platform === 'win32';
        const shell = isWindows ? 'cmd.exe' : '/bin/bash';

        const pty = spawn(shell, [], {
          cwd: project.path,
          env: { ...process.env, TERM: 'xterm-256color' },
          shell: true
        });

        terminals.set(socket.id, { pty, projectPath: project.path });

        pty.stdout.on('data', (data) => {
          socket.emit('output', data.toString());
        });

        pty.stderr.on('data', (data) => {
          socket.emit('output', data.toString());
        });

        pty.on('close', (code) => {
          socket.emit('exit', { code });
          terminals.delete(socket.id);
        });

        socket.emit('ready', { cwd: project.path });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('input', (data) => {
      const terminal = terminals.get(socket.id);
      if (terminal?.pty) {
        terminal.pty.stdin.write(data);
      }
    });

    socket.on('resize', ({ cols, rows }) => {
      // Handle terminal resize if using node-pty
    });

    socket.on('disconnect', () => {
      const terminal = terminals.get(socket.id);
      if (terminal?.pty) {
        terminal.pty.kill();
      }
      terminals.delete(socket.id);
      console.log('Terminal disconnected:', socket.id);
    });
  });
};
