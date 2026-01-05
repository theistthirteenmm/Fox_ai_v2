#!/bin/bash

# 🦊 Fox AI - Node.js Starter
# راه‌انداز سریع Node.js

# رنگها
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}🦊 Fox AI - Node.js Server${NC}"
echo "=========================="

# بررسی Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js نصب نیست${NC}"
    echo -e "${YELLOW}💡 نصب کنید: sudo apt install nodejs npm${NC}"
    exit 1
fi

# رفتن به پوشه web-node
cd web-node

# نصب وابستگی‌ها
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 نصب وابستگی‌های Node.js...${NC}"
    npm install
fi

# شروع سرور در بک‌گراند
echo -e "${GREEN}🚀 شروع Fox AI Server در بک‌گراند...${NC}"
echo -e "${BLUE}🌐 آدرس: http://localhost:4444${NC}"
echo -e "${YELLOW}⏹️  برای توقف: ./manage.sh stop${NC}"
echo ""

nohup node server.js > ../logs/node.log 2>&1 &
echo $! > ../logs/node.pid

sleep 2
echo -e "${GREEN}✅ سرور راه‌اندازی شد!${NC}"
