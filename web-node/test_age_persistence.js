const fs = require('fs');

// Read current Fox age data
const foxData = JSON.parse(fs.readFileSync('/root/hamedAi/Fox_Ai/data/fox_age.json', 'utf8'));

// Set birth date to yesterday for testing
const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);
foxData.birth_date = yesterday.toISOString();

// Save updated data
fs.writeFileSync('/root/hamedAi/Fox_Ai/data/fox_age.json', JSON.stringify(foxData, null, 2));

console.log('🧪 Test: Set Fox birth date to yesterday');
console.log(`📅 New birth date: ${foxData.birth_date}`);
console.log('🔄 Restart server to see Fox age as "1 ماهه"');
