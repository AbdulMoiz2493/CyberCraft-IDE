import express from 'express';
import path from 'path';
import fs from 'fs';
import Project from '../models/Project.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get file tree
router.get('/tree/:projectId', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const buildTree = (dirPath, relativePath = '') => {
      const items = fs.readdirSync(dirPath, { withFileTypes: true });
      return items
        .filter(item => !item.name.startsWith('.') && item.name !== 'node_modules')
        .map(item => {
          const itemPath = path.join(relativePath, item.name);
          if (item.isDirectory()) {
            return {
              name: item.name,
              path: itemPath,
              type: 'folder',
              children: buildTree(path.join(dirPath, item.name), itemPath)
            };
          }
          return {
            name: item.name,
            path: itemPath,
            type: 'file',
            extension: path.extname(item.name).slice(1)
          };
        })
        .sort((a, b) => {
          if (a.type === b.type) return a.name.localeCompare(b.name);
          return a.type === 'folder' ? -1 : 1;
        });
    };
    
    const tree = buildTree(project.path);
    res.json(tree);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Read file content
router.get('/read/:projectId', auth, async (req, res) => {
  try {
    const { filePath } = req.query;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const fullPath = path.join(project.path, filePath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    const content = fs.readFileSync(fullPath, 'utf-8');
    res.json({ content, path: filePath });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save file content
router.put('/save/:projectId', auth, async (req, res) => {
  try {
    const { filePath, content } = req.body;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const fullPath = path.join(project.path, filePath);
    fs.writeFileSync(fullPath, content);
    res.json({ message: 'File saved', path: filePath });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create file or folder
router.post('/create/:projectId', auth, async (req, res) => {
  try {
    const { filePath, type, content = '' } = req.body;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const fullPath = path.join(project.path, filePath);
    if (fs.existsSync(fullPath)) {
      return res.status(400).json({ error: 'File or folder already exists' });
    }
    
    if (type === 'folder') {
      fs.mkdirSync(fullPath, { recursive: true });
    } else {
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content);
    }
    
    res.status(201).json({ message: `${type} created`, path: filePath });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete file or folder
router.delete('/delete/:projectId', auth, async (req, res) => {
  try {
    const { filePath } = req.query;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const fullPath = path.join(project.path, filePath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'File or folder not found' });
    }
    
    fs.rmSync(fullPath, { recursive: true, force: true });
    res.json({ message: 'Deleted', path: filePath });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rename file or folder
router.put('/rename/:projectId', auth, async (req, res) => {
  try {
    const { oldPath, newPath } = req.body;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const fullOldPath = path.join(project.path, oldPath);
    const fullNewPath = path.join(project.path, newPath);
    
    if (!fs.existsSync(fullOldPath)) {
      return res.status(404).json({ error: 'File or folder not found' });
    }
    
    fs.renameSync(fullOldPath, fullNewPath);
    res.json({ message: 'Renamed', oldPath, newPath });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
