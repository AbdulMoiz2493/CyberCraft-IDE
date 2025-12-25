import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import AdmZip from 'adm-zip';
import Project from '../models/Project.js';
import { auth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECTS_DIR = path.join(__dirname, '../projects');

const router = express.Router();

// Get all projects
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({ user: req.userId }).sort({ lastOpened: -1 });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new project
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, language } = req.body;
    const projectPath = path.join(PROJECTS_DIR, req.userId.toString(), name);
    
    if (fs.existsSync(projectPath)) {
      return res.status(400).json({ error: 'Project already exists' });
    }
    
    fs.mkdirSync(projectPath, { recursive: true });
    
    // Create default files based on language
    if (language === 'javascript' || language === 'node') {
      fs.writeFileSync(path.join(projectPath, 'package.json'), JSON.stringify({
        name: name.toLowerCase().replace(/\s+/g, '-'),
        version: '1.0.0',
        main: 'index.js',
        scripts: { start: 'node index.js', dev: 'nodemon index.js' }
      }, null, 2));
      fs.writeFileSync(path.join(projectPath, 'index.js'), '// Start coding here\nconsole.log("Hello World!");');
    } else if (language === 'python') {
      fs.writeFileSync(path.join(projectPath, 'main.py'), '# Start coding here\nprint("Hello World!")');
      fs.writeFileSync(path.join(projectPath, 'requirements.txt'), '');
    } else if (language === 'html') {
      fs.writeFileSync(path.join(projectPath, 'index.html'), '<!DOCTYPE html>\n<html>\n<head>\n  <title>My Project</title>\n</head>\n<body>\n  <h1>Hello World!</h1>\n</body>\n</html>');
    }
    
    const project = new Project({
      name,
      description,
      user: req.userId,
      path: projectPath,
      language
    });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Import project from zip
router.post('/import', auth, upload.single('project'), async (req, res) => {
  try {
    const { name } = req.body;
    const projectPath = path.join(PROJECTS_DIR, req.userId.toString(), name);
    
    if (fs.existsSync(projectPath)) {
      return res.status(400).json({ error: 'Project already exists' });
    }
    
    fs.mkdirSync(projectPath, { recursive: true });
    
    const zip = new AdmZip(req.file.path);
    zip.extractAllTo(projectPath, true);
    
    // Clean up uploaded zip
    fs.unlinkSync(req.file.path);
    
    // Detect language
    let language = 'javascript';
    if (fs.existsSync(path.join(projectPath, 'requirements.txt')) || fs.existsSync(path.join(projectPath, 'main.py'))) {
      language = 'python';
    }
    
    const project = new Project({
      name,
      user: req.userId,
      path: projectPath,
      language
    });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single project
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    project.lastOpened = new Date();
    await project.save();
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Download project as ZIP
router.get('/:id/download', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    const zip = new AdmZip();
    
    const addFolderToZip = (folderPath, zipPath = '') => {
      const items = fs.readdirSync(folderPath, { withFileTypes: true });
      for (const item of items) {
        const fullPath = path.join(folderPath, item.name);
        const itemZipPath = zipPath ? `${zipPath}/${item.name}` : item.name;
        
        if (item.name === 'node_modules' || item.name.startsWith('.')) continue;
        
        if (item.isDirectory()) {
          addFolderToZip(fullPath, itemZipPath);
        } else {
          zip.addLocalFile(fullPath, zipPath || undefined);
        }
      }
    };
    
    addFolderToZip(project.path);
    
    const zipBuffer = zip.toBuffer();
    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${project.name}.zip"`,
      'Content-Length': zipBuffer.length
    });
    res.send(zipBuffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete project
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    
    // Delete project folder
    if (fs.existsSync(project.path)) {
      fs.rmSync(project.path, { recursive: true, force: true });
    }
    
    await Project.findByIdAndDelete(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
