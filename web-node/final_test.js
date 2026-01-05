const axios = require('axios');

async function finalTest() {
    console.log('🎯 Final Performance Test\n');
    
    const tests = [
        { msg: "سلام", type: "Dataset" },
        { msg: "چطوری؟", type: "Ollama" },
        { msg: "برنامه‌نویسی چیست؟", type: "Ollama" },
        { msg: "یک جوک بگو", type: "Ollama" }
    ];
    
    for (let i = 0; i < tests.length; i++) {
        const test = tests[i];
        console.log(`📝 Test ${i+1}: "${test.msg}" (${test.type})`);
        
        const start = Date.now();
        try {
            const response = await axios.post('http://localhost:4444/api/chat', {
                message: test.msg
            }, { timeout: 50000 });
            
            const time = Date.now() - start;
            console.log(`⏱️  Time: ${time}ms (${(time/1000).toFixed(1)}s)`);
            console.log(`💬 Response: ${response.data.response.substring(0, 100)}...`);
            console.log(`📏 Length: ${response.data.response.length} chars`);
            
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
        
        console.log('─'.repeat(60));
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

finalTest().catch(console.error);
