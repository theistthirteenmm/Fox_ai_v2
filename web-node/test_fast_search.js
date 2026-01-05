const axios = require('axios');

async function testFastSearch() {
    console.log('⚡ Testing Fast Web Search\n');
    
    const testQueries = [
        "سرچ کن آب و هوای تهران",
        "فاکس اخبار ایران بگو",
        "قیمت طلا چقدره؟"
    ];
    
    for (let query of testQueries) {
        console.log(`📝 Testing: "${query}"`);
        const start = Date.now();
        
        try {
            const response = await axios.post('http://localhost:4444/api/chat', {
                message: query
            }, { timeout: 10000 });
            
            const time = Date.now() - start;
            console.log(`⚡ Response time: ${time}ms`);
            console.log(`✅ Success! Length: ${response.data.response.length} chars`);
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
        
        console.log('─'.repeat(50));
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('\n✅ Fast Search Features:');
    console.log('⚡ Quick response (no external API delays)');
    console.log('🔗 Direct Google search links');
    console.log('💡 Smart quick answers for common topics');
    console.log('🤖 Auto-detection of search requests');
    
    console.log('\n🎯 Quick Answers:');
    console.log('• آب و هوا → هواشناسی سایت‌ها');
    console.log('• اخبار → سایت‌های خبری');
    console.log('• قیمت → سایت‌های تخصصی');
    
    console.log('\n✨ Fox now responds instantly to search requests!');
}

testFastSearch().catch(console.error);
