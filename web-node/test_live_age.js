const fs = require('fs');

// Read current Fox age data
const foxData = JSON.parse(fs.readFileSync('/root/hamedAi/Fox_Ai/data/fox_age.json', 'utf8'));

// Set birth date to 2 days ago for testing
const twoDaysAgo = new Date();
twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
foxData.birth_date = twoDaysAgo.toISOString();

// Save updated data
fs.writeFileSync('/root/hamedAi/Fox_Ai/data/fox_age.json', JSON.stringify(foxData, null, 2));

console.log('🧪 Test: Set Fox birth date to 2 days ago');
console.log(`📅 New birth date: ${foxData.birth_date}`);
console.log('🔄 Fox should now be "2 ماهه"');
console.log('🌐 Check frontend - age should update automatically every minute');
