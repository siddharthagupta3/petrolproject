import fs from 'fs';
import path from 'path';

const __dirname = path.resolve();

// List of duplicate legacy directories and files to delete
const LEGACY_PATHS = [
  'frontend',
  'dashboard',
  'signup',
  'vercel.json'
];

console.log('🧼 Starting OctaneFlow Workspace Cleanup...');

LEGACY_PATHS.forEach((relativePath) => {
  const absolutePath = path.join(__dirname, relativePath);
  
  if (fs.existsSync(absolutePath)) {
    try {
      const stats = fs.statSync(absolutePath);
      if (stats.isDirectory()) {
        fs.rmSync(absolutePath, { recursive: true, force: true });
        console.log(`✓ Deleted duplicate folder: ${relativePath}/`);
      } else {
        fs.unlinkSync(absolutePath);
        console.log(`✓ Deleted duplicate file: ${relativePath}`);
      }
    } catch (err) {
      console.error(`✗ Error deleting ${relativePath}:`, err.message);
    }
  } else {
    console.log(`- Path already cleared: ${relativePath}`);
  }
});

console.log('🎉 Workspace cleanup complete! Only your modern React.js application remains.');
console.log('👉 You can now delete this "cleanup.js" script file.');
