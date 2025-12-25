import chokidar from 'chokidar';
import path from 'path';
import Project from '../models/Project.js';

const watchers = new Map();

export const setupFileWatcher = (io) => {
  const fileNamespace = io.of('/files');

  fileNamespace.on('connection', (socket) => {
    console.log('File watcher connected:', socket.id);

    socket.on('watch', async ({ projectId, userId }) => {
      try {
        const project = await Project.findOne({ _id: projectId, user: userId });
        if (!project) {
          socket.emit('error', { message: 'Project not found' });
          return;
        }

        // Stop existing watcher
        if (watchers.has(socket.id)) {
          watchers.get(socket.id).close();
        }

        const watcher = chokidar.watch(project.path, {
          ignored: /(^|[\/\\])\.|node_modules/,
          persistent: true,
          ignoreInitial: true
        });

        watcher
          .on('add', (filePath) => {
            socket.emit('fileAdded', { path: path.relative(project.path, filePath) });
          })
          .on('change', (filePath) => {
            socket.emit('fileChanged', { path: path.relative(project.path, filePath) });
          })
          .on('unlink', (filePath) => {
            socket.emit('fileDeleted', { path: path.relative(project.path, filePath) });
          })
          .on('addDir', (dirPath) => {
            socket.emit('folderAdded', { path: path.relative(project.path, dirPath) });
          })
          .on('unlinkDir', (dirPath) => {
            socket.emit('folderDeleted', { path: path.relative(project.path, dirPath) });
          });

        watchers.set(socket.id, watcher);
        socket.emit('watching', { path: project.path });
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      if (watchers.has(socket.id)) {
        watchers.get(socket.id).close();
        watchers.delete(socket.id);
      }
      console.log('File watcher disconnected:', socket.id);
    });
  });
};
