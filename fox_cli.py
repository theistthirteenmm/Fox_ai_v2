#!/usr/bin/env python3
"""
Fox AI - Standalone CLI
CLI مستقل که از هر جا قابل اجراست
"""
import sys
import os
import json
import requests
from datetime import datetime

class FoxCLI:
    def __init__(self, server_ip="localhost"):
        self.server_url = f"http://{server_ip}:4444"
        self.api_url = f"http://{server_ip}:4444/api"
        self.history = []
        
    def check_server(self):
        """بررسی اتصال به سرور"""
        try:
            response = requests.get(f"{self.api_url}/health", timeout=3)
            return response.status_code == 200
        except:
            return False
    
    def send_message(self, message):
        """ارسال پیام به سرور"""
        try:
            response = requests.post(
                f"{self.api_url}/chat",
                json={"message": message},
                timeout=10
            )
            if response.status_code == 200:
                return response.json().get("response", "خطا در دریافت پاسخ")
            else:
                return f"خطای سرور: {response.status_code}"
        except requests.exceptions.ConnectionError:
            return "❌ اتصال به سرور برقرار نشد. آیا سرور روشن است؟"
        except requests.exceptions.Timeout:
            return "⏰ زمان اتصال تمام شد"
        except Exception as e:
            return f"خطا: {str(e)}"
    
    def offline_response(self, message):
        """پاسخ‌های آفلاین ساده"""
        responses = {
            "سلام": "سلام! (حالت آفلاین) 🦊",
            "حالت چطوره": "آفلاین هستم ولی خوبم!",
            "تست": "CLI کار می‌کنه! (آفلاین)",
            "کمک": "دستورات: /help, /status, /quit",
            "fox": "من Fox هستم! (آفلاین) 🦊"
        }
        
        for key, value in responses.items():
            if key in message.lower():
                return value
        
        return f"پیام دریافت شد: {message} (حالت آفلاین)"
    
    def show_help(self):
        """نمایش راهنما"""
        help_text = """
🦊 Fox AI - CLI مستقل

📋 دستورات:
  /help     - نمایش این راهنما
  /status   - وضعیت اتصال
  /history  - تاریخچه مکالمات
  /clear    - پاک کردن صفحه
  /quit     - خروج

💡 نکات:
  - اگه سرور روشن باشه، به صورت آنلاین کار می‌کنه
  - اگه سرور خاموش باشه، حالت آفلاین فعال میشه
  - برای روشن کردن سرور: python3 fox_ultra_simple.py

🌐 سرور: {self.server_url} (Node.js)
        """
        return help_text.strip()
    
    def show_status(self):
        """نمایش وضعیت"""
        if self.check_server():
            return "🟢 آنلاین - متصل به سرور Node.js"
        else:
            return "🔴 آفلاین - سرور در دسترس نیست"
    
    def run(self):
        """اجرای CLI"""
        print("🦊 Fox AI - CLI مستقل")
        print("=" * 40)
        print(self.show_status())
        print("برای راهنما /help تایپ کنید")
        print("برای خروج /quit تایپ کنید")
        print("-" * 40)
        
        while True:
            try:
                # دریافت ورودی
                user_input = input("\n🦊 شما: ").strip()
                
                if not user_input:
                    continue
                
                # دستورات خاص
                if user_input == "/quit":
                    print("👋 خداحافظ!")
                    break
                elif user_input == "/help":
                    print(self.show_help())
                    continue
                elif user_input == "/status":
                    print(self.show_status())
                    continue
                elif user_input == "/history":
                    if self.history:
                        print("\n📜 تاریخچه:")
                        for i, item in enumerate(self.history[-10:], 1):
                            print(f"{i}. {item}")
                    else:
                        print("تاریخچه خالی است")
                    continue
                elif user_input == "/clear":
                    os.system('cls' if os.name == 'nt' else 'clear')
                    continue
                
                # ارسال پیام
                print("💭 در حال پردازش...")
                
                if self.check_server():
                    response = self.send_message(user_input)
                else:
                    response = self.offline_response(user_input)
                
                print(f"🤖 Fox: {response}")
                
                # ذخیره در تاریخچه
                timestamp = datetime.now().strftime("%H:%M")
                self.history.append(f"[{timestamp}] شما: {user_input}")
                self.history.append(f"[{timestamp}] Fox: {response}")
                
                # محدود کردن تاریخچه
                if len(self.history) > 100:
                    self.history = self.history[-50:]
                
            except KeyboardInterrupt:
                print("\n\n👋 خداحافظ!")
                break
            except Exception as e:
                print(f"❌ خطا: {e}")

def main():
    """تابع اصلی"""
    import sys
    
    # دریافت IP سرور از آرگومان
    server_ip = "localhost"
    if len(sys.argv) > 1:
        server_ip = sys.argv[1]
    
    cli = FoxCLI(server_ip)
    print(f"🌐 اتصال به سرور: {cli.server_url}")
    cli.run()

if __name__ == "__main__":
    main()
