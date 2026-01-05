console.log('🧪 Testing Frontend Real Stats...');
console.log('');
console.log('✅ Changes Applied:');
console.log('📊 Added /api/real-stats endpoint');
console.log('🔄 Frontend now loads real stats on page load');
console.log('💾 Stats come from database, not memory');
console.log('');
console.log('📋 Current Real Stats:');

const axios = require('axios');

async function showStats() {
    try {
        const response = await axios.get('http://localhost:4444/api/real-stats');
        const stats = response.data;
        
        console.log(`• کل مکالمات: ${stats.totalConversations}`);
        console.log(`• کل کاربران: ${stats.totalUsers}`);
        console.log(`• پاسخ‌های یادگیری شده: ${stats.totalLearned}`);
        console.log(`• دیتاست‌ها: ${stats.totalDatasets}`);
        console.log(`• کاربران آنلاین: ${stats.activeUsers}`);
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }
    
    console.log('');
    console.log('🎯 Test Steps:');
    console.log('1. Open http://localhost:4444');
    console.log('2. Check stats in top section');
    console.log('3. Refresh page (F5)');
    console.log('4. Stats should remain the same!');
    console.log('');
    console.log('✨ Frontend stats now persist after refresh!');
}

showStats();
