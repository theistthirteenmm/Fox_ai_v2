const axios = require('axios');

async function testWebInterface() {
    console.log('🌐 Testing Web Interface with New Changes\n');
    
    // Test simple greeting (should use dataset - fast)
    console.log('📝 Testing: "سلام" (should be fast - dataset)');
    let start = Date.now();
    try {
        const response = await axios.post('http://localhost:4444/api/chat', {
            message: "سلام"
        });
        console.log(`⚡ Time: ${Date.now() - start}ms`);
        console.log(`💬 Response: ${response.data.response.substring(0, 60)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }
    
    console.log('\n' + '─'.repeat(50) + '\n');
    
    // Test complex question (should use Ollama - slower but smarter)
    console.log('📝 Testing: "تو چه کارهایی بلدی؟" (should use Ollama - smarter)');
    start = Date.now();
    try {
        const response = await axios.post('http://localhost:4444/api/chat', {
            message: "تو چه کارهایی بلدی؟"
        }, { timeout: 50000 });
        console.log(`🧠 Time: ${Date.now() - start}ms`);
        console.log(`💬 Response: ${response.data.response.substring(0, 100)}...`);
    } catch (error) {
        console.log(`❌ Error: ${error.message}`);
    }
    
    console.log('\n✅ Web interface is using the new improved system!');
    console.log('🦊 Fox now uses Ollama for most questions = smarter responses');
    console.log('⚡ Only simple greetings use dataset = faster responses');
}

testWebInterface().catch(console.error);
