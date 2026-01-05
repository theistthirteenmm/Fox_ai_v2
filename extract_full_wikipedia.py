#!/usr/bin/env python3
import json
import re
import xml.etree.ElementTree as ET
import bz2

def clean_text(text):
    """پاک‌سازی متن از کاراکترهای اضافی"""
    if not text:
        return ""
    
    # حذف تگ‌های ویکی
    text = re.sub(r'\{\{[^}]*\}\}', '', text)  # حذف templates
    text = re.sub(r'\[\[[^\]]*\]\]', '', text)  # حذف لینک‌ها
    text = re.sub(r'<[^>]+>', '', text)  # حذف HTML
    text = re.sub(r'&[a-zA-Z]+;', '', text)  # حذف entities
    text = re.sub(r'\s+', ' ', text)  # حذف فاصله‌های اضافی
    
    return text.strip()

def extract_from_wikipedia():
    """استخراج مستقیم از فایل ویکی‌پدیا"""
    try:
        print("🔄 پردازش فایل ویکی‌پدیا...")
        
        articles = []
        current_title = ""
        current_text = ""
        
        with bz2.open('fawiki-latest-pages-articles.xml.bz2', 'rt', encoding='utf-8') as f:
            for line_num, line in enumerate(f):
                if line_num % 50000 == 0:
                    print(f"📄 خط {line_num:,} - مقالات: {len(articles)}")
                
                # شناسایی عنوان
                if '<title>' in line:
                    current_title = re.search(r'<title>(.*?)</title>', line)
                    if current_title:
                        current_title = current_title.group(1).strip()
                
                # شناسایی متن
                if '<text' in line and current_title:
                    # جمع‌آوری کل متن مقاله
                    text_content = ""
                    while '</text>' not in line:
                        text_content += line
                        try:
                            line = next(f)
                        except StopIteration:
                            break
                    text_content += line
                    
                    # استخراج متن از تگ text
                    text_match = re.search(r'<text[^>]*>(.*?)</text>', text_content, re.DOTALL)
                    if text_match:
                        content = clean_text(text_match.group(1))
                        
                        # فقط مقالات با محتوای کافی
                        if len(content) > 100 and not current_title.startswith(('فایل:', 'رده:', 'الگو:', 'ویکی‌پدیا:')):
                            articles.append({
                                'q': f"درباره {current_title} بگو",
                                'a': content[:1000],  # محدود به 1000 کاراکتر
                                'category': 'wikipedia',
                                'source': 'ویکیپدیا فارسی',
                                'title': current_title
                            })
                    
                    current_title = ""
                
                # محدودیت تعداد مقالات
                if len(articles) >= 5000:
                    break
        
        # ذخیره فایل
        with open('datasets/wikipedia_full.json', 'w', encoding='utf-8') as f:
            json.dump(articles, f, ensure_ascii=False, indent=2)
        
        print(f"✅ {len(articles)} مقاله استخراج شد")
        print(f"💾 ذخیره شد: datasets/wikipedia_full.json")
        
        return len(articles)
        
    except Exception as e:
        print(f"❌ خطا: {e}")
        return 0

if __name__ == "__main__":
    extract_from_wikipedia()
