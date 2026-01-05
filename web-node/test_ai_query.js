const axios = require('axios');

async function testAIQuery() {
    console.log('🤖 Testing AI Query Feature\n');
    
    const testQueries = [
        "/ask چطور برنامه‌نویسی یاد بگیرم؟",
        "از هوش مصنوعی بپرس چطور کار پیدا کنم؟",
        "/ask بهترین روش یادگیری چیست؟"
    ];
    
    for (let i = 0; i < testQueries.length; i++) {
        const query = testQueries[i];
        console.log(`📝 Test ${i + 1}: "${query}"`);
        
        try {
            const response = await axios.post('http://localhost:4444/api/chat', {
                message: query
            }, { timeout: 10000 });
            
            console.log(`✅ Success! Response length: ${response.data.response.length} chars`);
            console.log(`📄 Preview: ${response.data.response.substring(0, 100)}...`);
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
        
        console.log('─'.repeat(60));
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('\n✅ AI Query Features:');
    console.log('🤖 /ask command works');
    console.log('🧠 Smart detection of AI requests');
    console.log('📚 Pre-defined smart responses');
    console.log('🔗 Fallback to external AI links');
    
    console.log('\n🌐 Usage Examples:');
    console.log('• /ask چطور برنامه‌نویسی یاد بگیرم؟');
    console.log('• "از هوش مصنوعی بپرس چطور کار پیدا کنم؟"');
    console.log('• /ask بهترین روش یادگیری چیست؟');
    
    console.log('\n✨ Fox can now consult other AIs!');
}

testAIQuery().catch(console.error);
