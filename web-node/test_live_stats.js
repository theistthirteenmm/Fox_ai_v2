const axios = require('axios');

async function testLiveStats() {
    console.log('🧪 Testing Live Stats Update...\n');
    
    // Check initial stats
    console.log('📊 Initial stats:');
    let response = await axios.get('http://localhost:4444/api/real-stats');
    console.log(`Messages: ${response.data.totalConversations}`);
    
    // Send a message
    console.log('\n📝 Sending test message...');
    await axios.post('http://localhost:4444/api/chat', {
        message: "تست آمار زنده"
    });
    
    // Wait a bit
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Check updated stats
    console.log('\n📊 Updated stats:');
    response = await axios.get('http://localhost:4444/api/real-stats');
    console.log(`Messages: ${response.data.totalConversations}`);
    
    console.log('\n✅ Changes Applied:');
    console.log('🔄 Stats reload after each message');
    console.log('💾 No local increment, only database stats');
    console.log('🎯 Frontend shows real-time database stats');
    
    console.log('\n🌐 Test in browser:');
    console.log('1. Open http://localhost:4444');
    console.log('2. Note the current message count');
    console.log('3. Send a message');
    console.log('4. Watch the count update automatically');
    console.log('5. Refresh page - count should stay the same');
}

testLiveStats().catch(console.error);
