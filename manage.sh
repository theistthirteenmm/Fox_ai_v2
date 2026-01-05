#!/bin/bash

# 🦊 Fox AI Management Script
# اسکریپت مدیریت Fox AI

# رنگ‌ها برای نمایش بهتر
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# تابع نمایش وضعیت
show_status() {
    echo -e "${BLUE}🔍 بررسی وضعیت Fox AI...${NC}"
    
    # بررسی پروسه
    if pgrep -f "fox" > /dev/null; then
        echo -e "${GREEN}✅ Fox AI در حال اجرا است${NC}"
        echo -e "${YELLOW}📊 پروسه‌های فعال:${NC}"
        ps aux | grep -E "(fox|python.*fox)" | grep -v grep
    else
        echo -e "${RED}❌ Fox AI در حال اجرا نیست${NC}"
    fi
    
    # بررسی پورت
    if netstat -tlnp 2>/dev/null | grep :4444 > /dev/null || ss -tlnp 2>/dev/null | grep :4444 > /dev/null; then
        echo -e "${GREEN}🌐 پورت 4444 فعال است${NC}"
        echo -e "${BLUE}🔗 آدرس: http://localhost:4444${NC}"
    else
        echo -e "${RED}🔴 پورت 4444 غیرفعال است${NC}"
    fi
}

# تابع شروع سیستم
start_system() {
    echo -e "${BLUE}🚀 راه‌اندازی Fox AI...${NC}"
    
    # بررسی محیط مجازی
    if [ ! -d "venv" ]; then
        echo -e "${YELLOW}📦 ایجاد محیط مجازی...${NC}"
        python3 -m venv venv
    fi
    
    # فعال‌سازی محیط مجازی
    source venv/bin/activate
    
    # نصب وابستگی‌ها
    echo -e "${YELLOW}📥 نصب وابستگی‌ها...${NC}"
    pip install -r requirements.txt > /dev/null 2>&1
    
    # شروع سرور
    echo -e "${GREEN}🦊 شروع Fox AI...${NC}"
    python3 fox.py web &
    
    # انتظار برای راه‌اندازی
    sleep 3
    show_status
}

# تابع توقف سیستم
stop_system() {
    echo -e "${YELLOW}⏹️  توقف Fox AI...${NC}"
    
    # کشتن پروسه‌های fox
    pkill -f "fox" 2>/dev/null
    pkill -f "python.*fox" 2>/dev/null
    
    # کشتن پروسه‌های پورت 4444
    if netstat -tlnp 2>/dev/null | grep :4444 > /dev/null; then
        PID=$(netstat -tlnp 2>/dev/null | grep :4444 | awk '{print $7}' | cut -d'/' -f1)
        if [ ! -z "$PID" ]; then
            kill -9 $PID 2>/dev/null
        fi
    fi
    
    echo -e "${RED}🔴 Fox AI متوقف شد${NC}"
}

# تابع ریستارت
restart_system() {
    echo -e "${BLUE}🔄 ریستارت Fox AI...${NC}"
    stop_system
    sleep 2
    start_system
}

# تابع پاک‌سازی کامل
reset_system() {
    echo -e "${RED}⚠️  پاک‌سازی کامل سیستم...${NC}"
    read -p "آیا مطمئن هستید؟ (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        stop_system
        
        # پاک کردن داده‌ها
        echo -e "${YELLOW}🗑️  پاک کردن داده‌ها...${NC}"
        rm -rf data/database/*.db
        rm -rf data/profiles/*
        rm -rf logs/*
        
        # ریست کردن تنظیمات
        echo -e "${YELLOW}⚙️  ریست تنظیمات...${NC}"
        cp .env.example .env 2>/dev/null || true
        
        echo -e "${GREEN}✅ سیستم پاک‌سازی شد${NC}"
    else
        echo -e "${BLUE}❌ عملیات لغو شد${NC}"
    fi
}

# تابع نمایش لاگ‌ها
show_logs() {
    echo -e "${BLUE}📋 نمایش لاگ‌های اخیر...${NC}"
    if [ -d "logs" ]; then
        tail -f logs/*.log 2>/dev/null || echo "هیچ لاگی یافت نشد"
    else
        echo "پوشه logs وجود ندارد"
    fi
}

# تابع راهنما
show_help() {
    echo -e "${BLUE}🦊 Fox AI Management Script${NC}"
    echo -e "${YELLOW}دستورات موجود:${NC}"
    echo "  start    - راه‌اندازی سیستم"
    echo "  stop     - توقف سیستم"
    echo "  restart  - ریستارت سیستم"
    echo "  status   - نمایش وضعیت"
    echo "  reset    - پاک‌سازی کامل"
    echo "  logs     - نمایش لاگ‌ها"
    echo "  help     - نمایش راهنما"
    echo ""
    echo -e "${BLUE}مثال:${NC}"
    echo "  ./manage.sh start"
    echo "  ./manage.sh status"
}

# منوی اصلی
case "$1" in
    start)
        start_system
        ;;
    stop)
        stop_system
        ;;
    restart)
        restart_system
        ;;
    status)
        show_status
        ;;
    reset)
        reset_system
        ;;
    logs)
        show_logs
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        echo -e "${RED}❌ دستور نامعتبر!${NC}"
        echo ""
        show_help
        exit 1
        ;;
esac
