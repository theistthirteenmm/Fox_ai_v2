#!/usr/bin/env node

// Simple fix: Make Ollama the main engine
const fs = require('fs');

const serverPath = '/root/hamedAi/Fox_Ai/web-node/server.js';
let content = fs.readFileSync(serverPath, 'utf8');

// Comment out dataset usage
content = content.replace(
  'const datasetResponse = datasetLearning.findResponse(message);',
  '// Dataset disabled - Ollama is main engine\n    // const datasetResponse = datasetLearning.findResponse(message);'
);

content = content.replace(
  /if \(datasetResponse\) \{[\s\S]*?return aiResponse;\s*\}/,
  '// Dataset response disabled'
);

fs.writeFileSync(serverPath, content);
console.log('✅ Dataset disabled - Ollama is now main engine');
