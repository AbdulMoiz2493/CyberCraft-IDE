import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  path: { type: String, required: true },
  language: { type: String, default: 'javascript' },
  lastOpened: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Project', projectSchema);
