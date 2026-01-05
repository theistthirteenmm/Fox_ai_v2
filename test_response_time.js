const axios = require('axios');

async function testResponseTime() {
    const testMessages = [
        "سلام",
        "چطوری؟",
        "هوا چطوره؟",
        "یک شعر بگو",
        "ریاضی بلدی؟"
    ];

    console.log('🧪 Testing Fox AI Response Times...\n');

    for (let i = 0; i < testMessages.length; i++) {
        const message = testMessages[i];
        console.log(`📝 Test ${i + 1}: "${message}"`);
        
        const startTime = Date.now();
        
        try {
            const response = await axios.post('http://localhost:4444/api/chat', {
                message: message
            }, {
                timeout: 120000 // 2 minute timeout
            });
            
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            console.log(`⏱️  Response Time: ${responseTime}ms (${(responseTime/1000).toFixed(2)}s)`);
            console.log(`💬 Response: ${response.data.response.substring(0, 100)}...`);
            console.log('─'.repeat(50));
            
            // Wait 2 seconds between requests
            await new Promise(resolve => setTimeout(resolve, 2000));
            
        } catch (error) {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            console.log(`❌ Error after ${responseTime}ms: ${error.message}`);
            console.log('─'.repeat(50));
        }
    }
}

// Check if server is running first
async function checkServer() {
    try {
        const response = await axios.get('http://localhost:4444/api/health', { timeout: 5000 });
        console.log('✅ Server is running');
        return true;
    } catch (error) {
        console.log('❌ Server is not running. Start it with: ./start-node.sh');
        return false;
    }
}

async function main() {
    const serverRunning = await checkServer();
    if (serverRunning) {
        await testResponseTime();
    }
}

main().catch(console.error);
