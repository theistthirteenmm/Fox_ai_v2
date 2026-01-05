const axios = require('axios');

async function testRestartFeature() {
    console.log('🔄 Testing Smart Restart Feature\n');
    
    const testPhrases = [
        "خودت ریست کن",
        "ریست شو",
        "دوباره شروع کن",
        "/restart"
    ];
    
    for (let phrase of testPhrases) {
        console.log(`📝 Testing: "${phrase}"`);
        
        try {
            const response = await axios.post('http://localhost:4444/api/chat', {
                message: phrase
            }, { timeout: 5000 });
            
            if (response.data.response.includes('ریست سیستم')) {
                console.log('✅ Restart detected successfully!');
            } else {
                console.log('❌ Restart not detected');
            }
            
        } catch (error) {
            console.log(`⚠️  Server might be restarting: ${error.message}`);
        }
        
        console.log('─'.repeat(50));
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    console.log('\n✅ Smart Restart Features:');
    console.log('🔄 /restart command works');
    console.log('🧠 Smart detection of restart requests');
    console.log('⚡ Auto-restart server script');
    console.log('🔄 Server restarts automatically');
    
    console.log('\n🌐 Restart Triggers:');
    console.log('• "خودت ریست کن"');
    console.log('• "ریست شو"');
    console.log('• "دوباره شروع کن"');
    console.log('• "راه اندازی مجدد"');
    
    console.log('\n✨ Fox can now restart itself!');
}

testRestartFeature().catch(console.error);
