"""
FastAPI Web Application - Simplified Version
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.requests import Request
from fastapi.responses import HTMLResponse
import json
import asyncio
import traceback
from backend.core.llm_engine import LLMEngine
from backend.core.conversation import ConversationManager
from backend.config.settings import settings

app = FastAPI(title="Fox - Personal AI Assistant")

# Static files and templates
app.mount("/static", StaticFiles(directory="web/static"), name="static")
templates = Jinja2Templates(directory="web/templates")

# Initialize core components only
llm = LLMEngine(
    model_name=settings.default_model,
    host=settings.ollama_host
)
conversation_manager = ConversationManager()

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    session_id = conversation_manager.start_new_session()
    
    try:
        while True:
            # Receive message
            data = await websocket.receive_text()
            message_data = json.loads(data)
            user_message = message_data.get("message", "").strip()
            
            if not user_message:
                continue
            
            # Add to conversation
            conversation_manager.add_message("user", user_message)
            
            # Send typing indicator
            await websocket.send_text(json.dumps({
                "type": "typing",
                "message": "در حال تایپ..."
            }))
            
            try:
                # Handle commands
                if user_message.startswith('/'):
                    response = handle_simple_command(user_message)
                else:
                    # Get context and generate response
                    context_messages = conversation_manager.get_enhanced_context()
                    response = llm.chat(context_messages)
                
                # Add response to conversation
                conversation_manager.add_message("assistant", response)
                
                # Send response
                await websocket.send_text(json.dumps({
                    "type": "message",
                    "message": response,
                    "sender": "assistant"
                }))
                
            except Exception as e:
                error_msg = f"خطا در پردازش پیام: {str(e)}"
                print(f"❌ Error: {error_msg}")
                print(traceback.format_exc())
                
                await websocket.send_text(json.dumps({
                    "type": "error",
                    "message": error_msg
                }))
                
    except WebSocketDisconnect:
        print("🔌 WebSocket disconnected")
    except Exception as e:
        print(f"❌ WebSocket error: {e}")
        print(traceback.format_exc())

def handle_simple_command(command: str) -> str:
    """Handle basic commands"""
    if command == "/help":
        return """
🦊 Fox AI Commands:
/help - نمایش این راهنما
/clear - پاک کردن مکالمه
/status - وضعیت سیستم
        """
    elif command == "/clear":
        conversation_manager.clear_conversation()
        return "✅ مکالمه پاک شد"
    elif command == "/status":
        return f"✅ Fox AI آماده است\n🤖 مدل: {settings.default_model}"
    else:
        return f"❌ دستور ناشناخته: {command}"

@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "Fox AI is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=4444)
