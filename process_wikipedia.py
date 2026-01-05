#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import bz2
import xml.etree.ElementTree as ET
import json
import re
from pathlib import Path
import time

def process_wikipedia_dump():
    """پردازش فایل ویکی‌پدیا فارسی"""
    
    dump_file = Path("fawiki-latest-pages-articles.xml.bz2")
    output_file = Path("datasets/wikipedia_large.json")
    
    if not dump_file.exists():
        print("❌ فایل ویکی‌پدیا یافت نشد!")
        return 0
    
    print(f"🔄 پردازش {dump_file.name}...")
    print(f"📊 حجم فایل: {dump_file.stat().st_size / 1024 / 1024:.1f} MB")
    
    articles = []
    processed = 0
    
    try:
        with bz2.open(dump_file, 'rt', encoding='utf-8') as f:
            current_title = ""
            current_text = ""
            in_page = False
            in_text = False
            
            for line_num, line in enumerate(f):
                if line_num % 100000 == 0:
                    print(f"📄 خط {line_num:,} - مقالات: {len(articles)}")
                
                line = line.strip()
                
                if '<page>' in line:
                    in_page = True
                    current_title = ""
                    current_text = ""
                
                elif '</page>' in line and in_page:
                    if current_title and current_text and is_useful_article(current_title, current_text):
                        clean_text = clean_content(current_text)
                        if len(clean_text) > 100:
                            articles.append({
                                "q": f"درباره {current_title} بگو",
                                "a": clean_text[:500] + "..." if len(clean_text) > 500 else clean_text,
                                "category": "wikipedia",
                                "source": "ویکی‌پدیا فارسی",
                                "title": current_title
                            })
                    
                    in_page = False
                    processed += 1
                    
                    # محدود کردن تعداد مقالات
                    if len(articles) >= 1000:
                        break
                
                elif in_page and '<title>' in line:
                    title_match = re.search(r'<title>(.*?)</title>', line)
                    if title_match:
                        current_title = title_match.group(1).strip()
                
                elif in_page and '<text' in line:
                    in_text = True
                    text_match = re.search(r'<text[^>]*>(.*)', line)
                    if text_match:
                        current_text = text_match.group(1)
                
                elif in_text and '</text>' in line:
                    text_match = re.search(r'(.*)</text>', line)
                    if text_match:
                        current_text += " " + text_match.group(1)
                    in_text = False
                
                elif in_text:
                    current_text += " " + line
    
    except Exception as e:
        print(f"❌ خطا در پردازش: {e}")
    
    # ذخیره نتایج
    if articles:
        output_file.parent.mkdir(exist_ok=True)
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(articles, f, ensure_ascii=False, indent=2)
        
        print(f"✅ ذخیره شد: {output_file}")
        print(f"📊 تعداد مقالات: {len(articles)}")
        return len(articles)
    
    return 0

def is_useful_article(title, content):
    """بررسی مفید بودن مقاله"""
    skip_prefixes = ['فایل:', 'رده:', 'الگو:', 'ویکی‌پدیا:', 'بحث:', 'کاربر:']
    
    for prefix in skip_prefixes:
        if title.startswith(prefix):
            return False
    
    if len(content) < 200:
        return False
        
    return True

def clean_content(content):
    """تمیز کردن محتوای ویکی"""
    content = re.sub(r'\{\{[^}]*\}\}', '', content)
    content = re.sub(r'\[\[([^|\]]*\|)?([^\]]*)\]\]', r'\2', content)
    content = re.sub(r'\[http[^\s\]]*\s*([^\]]*)\]', r'\1', content)
    content = re.sub(r'<[^>]*>', '', content)
    content = re.sub(r'\n+', ' ', content)
    content = re.sub(r'\s+', ' ', content)
    
    return content.strip()

if __name__ == "__main__":
    count = process_wikipedia_dump()
    print(f"\n🎉 {count} مقاله از ویکی‌پدیا پردازش شد!")
