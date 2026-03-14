import fs from 'fs';
import path from 'path';

const map = {
  'bg-white': 'dark:bg-dark-800',
  'bg-gray-50': 'dark:bg-dark-900',
  'bg-gray-100': 'dark:bg-gray-800',
  'text-gray-900': 'dark:text-white',
  'text-gray-800': 'dark:text-gray-100',
  'text-gray-700': 'dark:text-gray-200',
  'text-gray-600': 'dark:text-gray-300',
  'text-gray-500': 'dark:text-gray-400',
  'text-gray-400': 'dark:text-gray-500',
  'border-gray-100': 'dark:border-gray-700',
  'border-gray-200': 'dark:border-gray-700',
  'border-gray-300': 'dark:border-gray-600',
  'bg-gray-50/50': 'dark:bg-dark-900/50',
};

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.jsx')) results.push(file);
    }
  });
  return results;
}

const files = walk('./src');

files.forEach(file => {
  if (file.includes('Settings.jsx') || file.includes('Layout.jsx') || file.includes('App.jsx')) return;
  
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  Object.keys(map).forEach(key => {
    const val = map[key];
    const regex = new RegExp(`(?<![\\w-])(${key})(?![\\w-])`, 'g');
    
    // Replace carefully: only if not followed by the same dark: class in the immediate string
    content = content.replace(regex, (match, p1, offset, string) => {
        const nextPart = string.slice(offset, offset + 50);
        if (nextPart.includes(val)) return match;
        return `${match} ${val}`;
    });
  });

  // Ensure 'transition-colors' is added after dark: classes for smooth toggling if not present
  // Actually, we can skip transition-colors as standard is fine.
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
});
