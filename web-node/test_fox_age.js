const axios = require('axios');

async function testFoxAge() {
    console.log('🦊 Testing Fox Age Display\n');
    
    const response = await axios.get('http://localhost:4444/api/real-stats');
    const stats = response.data;
    
    console.log('📊 Current Stats:');
    console.log(`• کل مکالمات: ${stats.totalConversations}`);
    console.log(`• سن Fox: ${stats.foxAgeText} (${stats.foxAgeMonths} ماه)`);
    console.log(`• دیتاست‌ها: ${stats.totalDatasets}`);
    
    console.log('\n✅ Changes Applied:');
    console.log('🦊 Learning counter replaced with Fox age');
    console.log('📅 Age calculated as: 1 day = 1 month');
    console.log('📝 Age shown in Persian text format');
    
    console.log('\n🌐 Frontend Test:');
    console.log('1. Open http://localhost:4444');
    console.log('2. Check middle stat shows "سن Fox"');
    console.log(`3. Should display: "${stats.foxAgeText}"`);
    console.log('4. Refresh page - age stays the same');
    
    console.log('\n🎯 Fox Age System:');
    console.log('• 0 days = "تازه متولد شده"');
    console.log('• 1 day = "1 ماهه"');
    console.log('• 12 days = "1 ساله"');
    console.log('• Fox grows every day!');
}

testFoxAge().catch(console.error);
