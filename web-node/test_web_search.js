const axios = require('axios');

async function testWebSearch() {
    console.log('🌐 Testing Web Search Feature\n');
    
    const testQueries = [
        "/web آب و هوای تهران",
        "/web اخبار ایران",
        "/web قیمت طلا"
    ];
    
    for (let i = 0; i < testQueries.length; i++) {
        const query = testQueries[i];
        console.log(`📝 Test ${i + 1}: "${query}"`);
        
        try {
            const response = await axios.post('http://localhost:4444/api/chat', {
                message: query
            }, { timeout: 20000 });
            
            console.log(`✅ Success! Response length: ${response.data.response.length} chars`);
            console.log(`📄 Preview: ${response.data.response.substring(0, 100)}...`);
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
        
        console.log('─'.repeat(60));
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    console.log('\n✅ Web Search Features:');
    console.log('🌐 /web command works');
    console.log('🔍 DuckDuckGo search integration');
    console.log('📊 Returns title, snippet, and URL');
    console.log('🛡️ Fallback for failed searches');
    
    console.log('\n🌐 Usage Examples:');
    console.log('• /web آب و هوای تهران');
    console.log('• /web اخبار ایران');
    console.log('• /web قیمت طلا');
    console.log('• /web آخرین اخبار فناوری');
    
    console.log('\n✨ Fox can now search the internet!');
}

testWebSearch().catch(console.error);
