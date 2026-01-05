const axios = require('axios');

async function testComplexQueries() {
    const complexMessages = [
        "یک شعر زیبا درباره طبیعت بگو",
        "تفاوت بین هوش مصنوعی و یادگیری ماشین چیست؟",
        "چطور می‌تونم یک برنامه پایتون بنویسم؟"
    ];

    console.log('🧪 Testing Complex Queries (Ollama Required)...\n');

    for (let i = 0; i < complexMessages.length; i++) {
        const message = complexMessages[i];
        console.log(`📝 Complex Test ${i + 1}: "${message}"`);
        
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
            console.log(`💬 Response Length: ${response.data.response.length} chars`);
            console.log(`📄 Response Preview: ${response.data.response.substring(0, 100)}...`);
            console.log('─'.repeat(60));
            
            // Wait between requests
            await new Promise(resolve => setTimeout(resolve, 2000));
            
        } catch (error) {
            const endTime = Date.now();
            const responseTime = endTime - startTime;
            
            console.log(`❌ Error after ${responseTime}ms: ${error.message}`);
            console.log('─'.repeat(60));
        }
    }
}

testComplexQueries().catch(console.error);
