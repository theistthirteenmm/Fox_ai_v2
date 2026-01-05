#!/bin/bash

# 🦊 Fox AI - Auto Restart Server
# سرور با قابلیت راه‌اندازی مجدد خودکار

# رنگها
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🦊 Fox AI - Auto Restart Server${NC}"
echo "=================================="

# رفتن به پوشه web-node
cd web-node

# حلقه راه‌اندازی مجدد
while true; do
    echo -e "${GREEN}🚀 شروع Fox AI Server...${NC}"
    echo -e "${BLUE}🌐 آدرس: http://localhost:4444${NC}"
    echo -e "${YELLOW}⏹️  برای توقف: Ctrl+C${NC}"
    echo ""
    
    # اجرای سرور
    node server.js
    
    # اگر سرور خروج کرد
    echo -e "${YELLOW}🔄 سرور متوقف شد. راه‌اندازی مجدد در 3 ثانیه...${NC}"
    sleep 3
done
