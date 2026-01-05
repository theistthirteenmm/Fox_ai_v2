#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import bz2
import xml.etree.ElementTree as ET
import json
import re
from pathlib import Path
import time

class WikipediaDownloader:
    def __init__(self):
        self.url = "https://dumps.wikimedia.org/fawiki/latest/fawiki-latest-pages-articles.xml.bz2"
        self.datasets_dir = Path("datasets")
        self.datasets_dir.mkdir(exist_ok=True)
        
    def download_sample(self, max_size_mb=50):
        """دانلود نمونه محدود از ویکی‌پدیا"""
        print("🔄 شروع دانلود نمونه ویکی‌پدیا فارسی...")
        
        try:
            response = requests.get(self.url, stream=True)
            response.raise_for_status()
            
            total_size = 0
            max_size = max_size_mb * 1024 * 1024  # تبدیل به بایت
            
            compressed_data = b""
            
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    compressed_data += chunk
                    total_size += len(chunk)
                    
                    if total_size >= max_size:
                        print(f"⚠️ محدودیت {max_size_mb}MB رسید، دانلود متوقف شد")
                        break
                    
                    if total_size % (1024*1024) == 0:
                        print(f"📥 دانلود شده: {total_size//1024//1024}MB")
            
            print(f"✅ دانلود کامل: {total_size//1024//1024}MB")
            return compressed_data
            
        except Exception as e:
            print(f"❌ خطا در دانلود: {e}")
            return None
    
    def extract_articles(self, compressed_data, max_articles=1000):
        """استخراج مقالات از داده فشرده"""
        print("🔄 استخراج مقالات...")
        
        try:
            # باز کردن فایل فشرده
            xml_data = bz2.decompress(compressed_data).decode('utf-8', errors='ignore')
            
            articles = []
            
            # پردازش XML با regex (سریع‌تر از ET)
            page_pattern = r'<page>(.*?)</page>'
            title_pattern = r'<title>(.*?)</title>'
            text_pattern = r'<text[^>]*>(.*?)</text>'
            
            pages = re.findall(page_pattern, xml_data, re.DOTALL)
            
            for i, page in enumerate(pages[:max_articles]):
                if i % 100 == 0:
                    print(f"📄 پردازش شده: {i} مقاله")
                
                title_match = re.search(title_pattern, page)
                text_match = re.search(text_pattern, page, re.DOTALL)
                
                if title_match and text_match:
                    title = title_match.group(1).strip()
                    content = text_match.group(1).strip()
                    
                    # فیلتر کردن مقالات مفید
                    if self.is_useful_article(title, content):
                        clean_content = self.clean_content(content)
                        
                        if len(clean_content) > 100:  # حداقل 100 کاراکتر
                            articles.append({
                                "q": f"درباره {title} بگو",
                                "a": clean_content[:500] + "..." if len(clean_content) > 500 else clean_content,
                                "category": "wikipedia",
                                "source": "فارسی ویکی‌پدیا",
                                "title": title
                            })
            
            print(f"✅ استخراج کامل: {len(articles)} مقاله")
            return articles
            
        except Exception as e:
            print(f"❌ خطا در استخراج: {e}")
            return []
    
    def is_useful_article(self, title, content):
        """بررسی مفید بودن مقاله"""
        # حذف صفحات غیرمفید
        skip_prefixes = ['فایل:', 'رده:', 'الگو:', 'ویکی‌پدیا:', 'بحث:', 'کاربر:']
        
        for prefix in skip_prefixes:
            if title.startswith(prefix):
                return False
        
        # حداقل طول محتوا
        if len(content) < 200:
            return False
            
        return True
    
    def clean_content(self, content):
        """تمیز کردن محتوای ویکی"""
        # حذف تگ‌های ویکی
        content = re.sub(r'\{\{[^}]*\}\}', '', content)  # حذف templates
        content = re.sub(r'\[\[([^|\]]*\|)?([^\]]*)\]\]', r'\2', content)  # لینک‌ها
        content = re.sub(r'\[http[^\s\]]*\s*([^\]]*)\]', r'\1', content)  # لینک‌های خارجی
        content = re.sub(r'<[^>]*>', '', content)  # تگ‌های HTML
        content = re.sub(r'\n+', ' ', content)  # خطوط جدید
        content = re.sub(r'\s+', ' ', content)  # فاصله‌های اضافی
        
        return content.strip()
    
    def save_dataset(self, articles):
        """ذخیره دیتاست"""
        output_file = self.datasets_dir / "wikipedia_farsi.json"
        
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(articles, f, ensure_ascii=False, indent=2)
        
        print(f"💾 ذخیره شد: {output_file}")
        print(f"📊 تعداد مقالات: {len(articles)}")
        
        return len(articles)
    
    def run(self):
        """اجرای کامل فرآیند"""
        print("🚀 شروع دانلود و پردازش ویکی‌پدیا فارسی...")
        
        # دانلود نمونه محدود
        compressed_data = self.download_sample(max_size_mb=20)  # 20MB
        
        if not compressed_data:
            return 0
        
        # استخراج مقالات
        articles = self.extract_articles(compressed_data, max_articles=500)
        
        if not articles:
            return 0
        
        # ذخیره
        count = self.save_dataset(articles)
        
        print(f"\n🎉 کامل شد! {count} مقاله از ویکی‌پدیا فارسی اضافه شد!")
        return count

if __name__ == "__main__":
    downloader = WikipediaDownloader()
    downloader.run()
