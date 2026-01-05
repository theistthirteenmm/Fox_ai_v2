#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import sys
import os
sys.path.append('/root/hamedAi/Fox_Ai/venv/lib/python3.12/site-packages')

from datasets import load_dataset
import json
from pathlib import Path
import time

def download_persian_qa():
    """دانلود Persian QA Dataset"""
    try:
        print("🔄 دانلود Persian QA Dataset...")
        dataset = load_dataset("SajjadAyoubi/persian_qa")
        
        data = []
        for split in dataset.keys():
            for item in dataset[split]:
                data.append({
                    "question": item.get("question", ""),
                    "answer": item.get("answer", ""),
                    "context": item.get("context", ""),
                    "split": split,
                    "source": "persian_qa"
                })
        
        output_file = Path("datasets/persian_qa_dataset.json")
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Persian QA: {len(data)} آیتم ذخیره شد")
        return True
        
    except Exception as e:
        print(f"❌ خطا در Persian QA: {e}")
        return False

def download_scientific_qa():
    """دانلود Persian Scientific QA"""
    try:
        print("🔄 دانلود Persian Scientific QA...")
        dataset = load_dataset("safora/persian-scientific-qa")
        
        data = []
        for split in dataset.keys():
            for item in dataset[split]:
                data.append({
                    "question": item.get("question", ""),
                    "answer": item.get("answer", ""),
                    "context": item.get("context", ""),
                    "split": split,
                    "source": "scientific_qa"
                })
        
        output_file = Path("datasets/persian_scientific_qa.json")
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        
        print(f"✅ Scientific QA: {len(data)} آیتم ذخیره شد")
        return True
        
    except Exception as e:
        print(f"❌ خطا در Scientific QA: {e}")
        return False

def main():
    print("🚀 دانلود دیتاست‌های فارسی از Hugging Face...")
    
    # ایجاد پوشه datasets
    Path("datasets").mkdir(exist_ok=True)
    
    # دانلود دیتاست‌ها
    download_persian_qa()
    time.sleep(2)
    
    download_scientific_qa()
    time.sleep(2)
    
    print("✅ دانلود کامل شد!")

if __name__ == "__main__":
    main()
