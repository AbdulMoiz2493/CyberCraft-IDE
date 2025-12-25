import express from 'express';
import { spawn } from 'child_process';
import Project from '../models/Project.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Execute command
router.post('/execute/:projectId', auth, async (req, res) => {
  let responded = false;
  let timeoutId = null;

  try {
    const { command } = req.body;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const isWindows = process.platform === 'win32';
    const shell = isWindows ? 'cmd.exe' : '/bin/bash';
    const shellArgs = isWindows ? ['/c', command] : ['-c', command];

    const child = spawn(shell, shellArgs, {
      cwd: project.path,
      env: { ...process.env, FORCE_COLOR: '1' }
    });

    let output = '';
    let errorOutput = '';

    child.stdout.on('data', (data) => {
      output += data.toString();
    });

    child.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    child.on('close', (code) => {
      if (!responded) {
        responded = true;
        if (timeoutId) clearTimeout(timeoutId);
        res.json({
          output: output || errorOutput,
          exitCode: code,
          success: code === 0
        });
      }
    });

    child.on('error', (error) => {
      if (!responded) {
        responded = true;
        if (timeoutId) clearTimeout(timeoutId);
        res.status(500).json({ error: error.message });
      }
    });

    // Timeout after 60 seconds
    timeoutId = setTimeout(() => {
      if (!responded) {
        responded = true;
        child.kill();
        res.status(408).json({ error: 'Command timed out', output: output || errorOutput });
      }
    }, 60000);

  } catch (error) {
    if (!responded) {
      responded = true;
      if (timeoutId) clearTimeout(timeoutId);
      res.status(500).json({ error: error.message });
    }
  }
});

// Install dependencies
router.post('/install/:projectId', auth, async (req, res) => {
  let responded = false;
  let timeoutId = null;

  try {
    const { packageManager = 'npm', packages = [] } = req.body;
    const project = await Project.findOne({ _id: req.params.projectId, user: req.userId });
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    let command;
    if (packages.length > 0) {
      command = packageManager === 'npm' 
        ? `npm install ${packages.join(' ')}` 
        : `yarn add ${packages.join(' ')}`;
    } else {
      command = packageManager === 'npm' ? 'npm install' : 'yarn';
    }

    const isWindows = process.platform === 'win32';
    const shell = isWindows ? 'cmd.exe' : '/bin/bash';
    const shellArgs = isWindows ? ['/c', command] : ['-c', command];

    const child = spawn(shell, shellArgs, {
      cwd: project.path,
      env: { ...process.env }
    });

    let output = '';

    child.stdout.on('data', (data) => {
      output += data.toString();
    });

    child.stderr.on('data', (data) => {
      output += data.toString();
    });

    child.on('close', (code) => {
      if (!responded) {
        responded = true;
        if (timeoutId) clearTimeout(timeoutId);
        res.json({ output, exitCode: code, success: code === 0 });
      }
    });

    child.on('error', (error) => {
      if (!responded) {
        responded = true;
        if (timeoutId) clearTimeout(timeoutId);
        res.status(500).json({ error: error.message });
      }
    });

    // Timeout after 5 minutes for install
    timeoutId = setTimeout(() => {
      if (!responded) {
        responded = true;
        child.kill();
        res.status(408).json({ error: 'Installation timed out', output });
      }
    }, 300000);

  } catch (error) {
    if (!responded) {
      responded = true;
      if (timeoutId) clearTimeout(timeoutId);
      res.status(500).json({ error: error.message });
    }
  }
});

export default router;
