const axios = require('axios');

async function testRealStats() {
    console.log('🧪 Testing Real Database Stats...\n');
    
    // Send a few messages first to create data
    console.log('📝 Sending test messages to create data...');
    
    await axios.post('http://localhost:4444/api/chat', {
        message: "سلام"
    });
    
    await axios.post('http://localhost:4444/api/chat', {
        message: "چطوری؟"
    });
    
    console.log('✅ Test messages sent\n');
    
    // Now check stats
    console.log('📊 Checking /status command...');
    
    try {
        const response = await axios.post('http://localhost:4444/api/chat', {
            message: "/status"
        });
        
        console.log('📋 Status Response:');
        console.log(response.data.response);
        
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }
    
    console.log('\n🔄 Now refresh the page and check if stats persist!');
}

testRealStats().catch(console.error);
