#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import requests
import json
import os
import time
from pathlib import Path
import zipfile
import tarfile
from urllib.parse import urlparse
import subprocess

class DatasetDownloader:
    def __init__(self):
        self.datasets_dir = Path("datasets")
        self.datasets_dir.mkdir(exist_ok=True)
        
        self.urls = [
            "https://huggingface.co/datasets/SajjadAyoubi/persian_qa",
            "https://huggingface.co/datasets/safora/persian-scientific-qa", 
            "https://huggingface.co/collections/PersianAICommunity/persian-datasets",
            "https://nlpdataset.ir/",
            "https://www.kaggle.com/datasets/jamshidjdmy/persianquad",
            "https://www.kaggle.com/datasets/miladfa7/persian-wikipedia-dataset",
            "https://github.com/BigData-IsfahanUni/PersianQuAD"
        ]
    
    def download_huggingface_dataset(self, dataset_name):
        """دانلود دیتاست از Hugging Face"""
        try:
            print(f"🔄 دانلود {dataset_name} از Hugging Face...")
            
            # استفاده از huggingface_hub
            cmd = f"pip install huggingface_hub datasets"
            subprocess.run(cmd, shell=True, capture_output=True)
            
            # دانلود دیتاست
            from datasets import load_dataset
            dataset = load_dataset(dataset_name)
            
            # تبدیل به JSON
            output_file = self.datasets_dir / f"{dataset_name.replace('/', '_')}.json"
            
            data = []
            for split in dataset.keys():
                for item in dataset[split]:
                    data.append({
                        "question": item.get("question", ""),
                        "answer": item.get("answer", ""),
                        "context": item.get("context", ""),
                        "split": split
                    })
            
            with open(output_file, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            
            print(f"✅ ذخیره شد: {output_file}")
            return True
            
        except Exception as e:
            print(f"❌ خطا در دانلود {dataset_name}: {e}")
            return False
    
    def download_github_dataset(self, repo_url):
        """دانلود دیتاست از GitHub"""
        try:
            print(f"🔄 دانلود از GitHub: {repo_url}")
            
            # استخراج نام repo
            repo_name = repo_url.split('/')[-1]
            
            # کلون repository
            cmd = f"git clone {repo_url} temp_{repo_name}"
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            
            if result.returncode == 0:
                # جستجو برای فایل‌های JSON
                temp_dir = Path(f"temp_{repo_name}")
                json_files = list(temp_dir.glob("**/*.json"))
                
                for json_file in json_files:
                    if json_file.stat().st_size > 1000:  # فقط فایل‌های بزرگ
                        output_file = self.datasets_dir / f"{repo_name}_{json_file.name}"
                        json_file.rename(output_file)
                        print(f"✅ ذخیره شد: {output_file}")
                
                # پاک کردن temp
                subprocess.run(f"rm -rf temp_{repo_name}", shell=True)
                return True
            else:
                print(f"❌ خطا در کلون: {result.stderr}")
                return False
                
        except Exception as e:
            print(f"❌ خطا در دانلود GitHub: {e}")
            return False
    
    def download_all(self):
        """دانلود همه دیتاست‌ها"""
        print("🚀 شروع دانلود دیتاست‌های فارسی...")
        
        # 1. Persian QA
        self.download_huggingface_dataset("SajjadAyoubi/persian_qa")
        time.sleep(2)
        
        # 2. Persian Scientific QA  
        self.download_huggingface_dataset("safora/persian-scientific-qa")
        time.sleep(2)
        
        # 3. PersianQuAD از GitHub
        self.download_github_dataset("https://github.com/BigData-IsfahanUni/PersianQuAD")
        time.sleep(2)
        
        print("✅ دانلود کامل شد!")
        
        # نمایش آمار
        self.show_stats()
    
    def show_stats(self):
        """نمایش آمار دیتاست‌ها"""
        print("\n📊 آمار دیتاست‌های دانلود شده:")
        
        total_size = 0
        total_files = 0
        
        for file in self.datasets_dir.glob("*.json"):
            size = file.stat().st_size
            total_size += size
            total_files += 1
            
            # شمارش آیتم‌ها
            try:
                with open(file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        items = len(data)
                    else:
                        items = 1
                
                print(f"• {file.name}: {items:,} آیتم ({size/1024/1024:.1f} MB)")
            except:
                print(f"• {file.name}: ({size/1024/1024:.1f} MB)")
        
        print(f"\n🎯 کل: {total_files} فایل، {total_size/1024/1024:.1f} MB")

if __name__ == "__main__":
    downloader = DatasetDownloader()
    downloader.download_all()
