const fs = require('fs');

// Read the server.js file
let content = fs.readFileSync('server.js', 'utf8');

// Optimize Ollama parameters for CPU
const oldOptions = `        options: {
          temperature: 0.7,
          top_p: 0.9,
          top_k: 40,
          repeat_penalty: 1.1,
          num_predict: 512
        }`;

const newOptions = `        options: {
          temperature: 0.7,
          top_p: 0.9,
          top_k: 20,
          repeat_penalty: 1.1,
          num_predict: 200,
          num_ctx: 1024
        }`;

content = content.replace(oldOptions, newOptions);

// Reduce timeout
content = content.replace('timeout: 120000', 'timeout: 45000');

// Write back
fs.writeFileSync('server.js', content);
console.log('✅ Optimized for CPU performance!');
console.log('🔧 Reduced num_predict to 200 tokens');
console.log('🔧 Reduced timeout to 45 seconds');
console.log('🔧 Optimized generation parameters');
