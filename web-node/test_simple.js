const axios = require('axios');

async function testSimple() {
    console.log('🧪 Testing Simple vs Complex...\n');
    
    // Test simple greeting (should use dataset)
    console.log('📝 Simple Test: "سلام"');
    let start = Date.now();
    try {
        const response = await axios.post('http://localhost:4444/api/chat', {
            message: "سلام"
        }, { timeout: 10000 });
        console.log(`⏱️  Time: ${Date.now() - start}ms`);
        console.log(`💬 Response: ${response.data.response.substring(0, 80)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }
    
    console.log('\n' + '─'.repeat(50) + '\n');
    
    // Test complex question (should use Ollama)
    console.log('📝 Complex Test: "آسمان چرا آبیه؟"');
    start = Date.now();
    try {
        const response = await axios.post('http://localhost:4444/api/chat', {
            message: "آسمان چرا آبیه؟"
        }, { timeout: 60000 });
        console.log(`⏱️  Time: ${Date.now() - start}ms`);
        console.log(`💬 Response: ${response.data.response.substring(0, 100)}...`);
    } catch (error) {
        console.log(`❌ Error after ${Date.now() - start}ms: ${error.message}`);
    }
}

testSimple().catch(console.error);
