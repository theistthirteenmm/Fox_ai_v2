"""
FastAPI Web Application - Ultra Simple Version
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.requests import Request
from fastapi.responses import HTMLResponse
import json
import traceback
import time

app = FastAPI(title="Fox - Personal AI Assistant")

# Static files and templates
app.mount("/static", StaticFiles(directory="web/static"), name="static")
templates = Jinja2Templates(directory="web/templates")

# Simple conversation storage
conversations = {}

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    session_id = f"session_{int(time.time())}"
    conversations[session_id] = []
    
    print(f"🔌 WebSocket connected: {session_id}")
    
    try:
        while True:
            # Receive message
            data = await websocket.receive_text()
            message_data = json.loads(data)
            user_message = message_data.get("message", "").strip()
            
            if not user_message:
                continue
            
            print(f"📥 [{session_id}] Received: {user_message}")
            
            # Store message
            conversations[session_id].append({"role": "user", "content": user_message})
            
            # Send typing indicator
            await websocket.send_text(json.dumps({
                "type": "typing",
                "message": "در حال تایپ..."
            }))
            
            try:
                # Handle commands
                if user_message.startswith('/'):
                    response = handle_command(user_message)
                else:
                    # Generate AI response
                    response = await generate_response(user_message, conversations[session_id])
                
                print(f"📤 [{session_id}] Sending: {response[:50]}...")
                
                # Store response
                conversations[session_id].append({"role": "assistant", "content": response})
                
                # Send response
                await websocket.send_text(json.dumps({
                    "type": "message",
                    "message": response,
                    "sender": "assistant"
                }))
                
            except Exception as e:
                error_msg = f"خطا در پردازش: {str(e)}"
                print(f"❌ [{session_id}] Error: {error_msg}")
                print(traceback.format_exc())
                
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": error_msg
                }))
                
    except WebSocketDisconnect:
        print(f"🔌 [{session_id}] WebSocket disconnected")
        if session_id in conversations:
            del conversations[session_id]
    except Exception as e:
        print(f"❌ [{session_id}] WebSocket error: {e}")
        print(traceback.format_exc())

async def generate_response(user_message: str, conversation_history: list) -> str:
    """Generate AI response using Ollama"""
    try:
        import requests
        
        # Prepare messages for Ollama
        messages = []
        
        # Add system prompt
        messages.append({
            "role": "system", 
            "content": "تو یک دستیار هوشمند فارسیزبان هستی به نام Fox. پاسخ‌هایت کوتاه، مفید و دوستانه باشد."
        })
        
        # Add conversation history (last 10 messages)
        for msg in conversation_history[-10:]:
            messages.append(msg)
        
        # Call Ollama API
        response = requests.post(
            "http://localhost:11434/api/chat",
            json={
                "model": "qwen2:7b",
                "messages": messages,
                "stream": False
            },
            timeout=30
        )
        
        if response.status_code == 200:
            result = response.json()
            return result.get("message", {}).get("content", "متاسفم، نتوانستم پاسخ تولید کنم.")
        else:
            return f"خطا در اتصال به Ollama: {response.status_code}"
            
    except Exception as e:
        print(f"❌ Ollama error: {e}")
        return f"خطا در تولید پاسخ: {str(e)}"

def handle_command(command: str) -> str:
    """Handle basic commands"""
    if command == "/help":
        return """🦊 Fox AI Commands:
/help - نمایش این راهنما
/clear - پاک کردن مکالمه
/status - وضعیت سیستم
/time - زمان فعلی"""
    elif command == "/clear":
        return "✅ مکالمه پاک شد"
    elif command == "/status":
        return "✅ Fox AI آماده است\n🤖 مدل: qwen2:7b"
    elif command == "/time":
        import datetime
        now = datetime.datetime.now()
        return f"🕐 زمان فعلی: {now.strftime('%Y-%m-%d %H:%M:%S')}"
    else:
        return f"❌ دستور ناشناخته: {command}\nبرای راهنما /help تایپ کنید"

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        import requests
        # Test Ollama connection
        response = requests.get("http://localhost:11434/api/tags", timeout=5)
        ollama_ok = response.status_code == 200
        
        return {
            "status": "ok" if ollama_ok else "degraded",
            "ollama": ollama_ok,
            "active_sessions": len(conversations)
        }
    except:
        return {
            "status": "degraded", 
            "ollama": False,
            "active_sessions": len(conversations)
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=4444)
