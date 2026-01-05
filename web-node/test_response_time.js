const axios = require('axios');

async function testResponseTime() {
    const testMessages = [
        "سلام",
        "چطوری؟", 
        "هوا چطوره؟"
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
                timeout: 120000
            });
            
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            console.log(`⏱️  Response Time: ${responseTime}ms (${(responseTime/1000).toFixed(2)}s)`);
            console.log(`💬 Response: ${response.data.response.substring(0, 80)}...`);
            console.log('─'.repeat(50));
            
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            console.log(`❌ Error after ${responseTime}ms: ${error.message}`);
            console.log('─'.repeat(50));
        }
    }
}

async function checkServer() {
    try {
        await axios.get('http://localhost:4444/api/health', { timeout: 5000 });
        console.log('✅ Server is running\n');
        return true;
    } catch (error) {
        console.log('❌ Server not running. Start with: ./start-node.sh');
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
