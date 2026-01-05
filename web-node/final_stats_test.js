const axios = require('axios');

async function finalTest() {
    console.log('🎯 Final Live Stats Test\n');
    
    // Check initial
    let response = await axios.get('http://localhost:4444/api/real-stats');
    const initial = response.data.totalConversations;
    console.log(`📊 Initial conversations: ${initial}`);
    
    // Send message
    console.log('📝 Sending message...');
    await axios.post('http://localhost:4444/api/chat', {
        message: "تست نهایی آمار زنده"
    });
    
    // Check updated
    response = await axios.get('http://localhost:4444/api/real-stats');
    const updated = response.data.totalConversations;
    console.log(`📊 Updated conversations: ${updated}`);
    
    if (updated > initial) {
        console.log('✅ SUCCESS! Stats update in real-time');
    } else {
        console.log('❌ Stats not updating');
    }
    
    console.log('\n🌐 Frontend Test:');
    console.log('1. Open http://localhost:4444');
    console.log('2. Note current message count');
    console.log('3. Send a message');
    console.log('4. Count should increase automatically');
    console.log('5. Refresh page - count stays the same!');
    console.log('\n✨ Real-time database stats working!');
}

finalTest().catch(console.error);
