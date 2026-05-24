from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from app.memory.session import session_memory
from app.services.groq_service import groq_service
from app.utils.logger import log_interaction

router = APIRouter()

class ChatRequest(BaseModel):
    message: str = Field(..., description="The user's transcript or input text.")
    session_id: str = Field(..., description="Unique session identifier for memory context.")

    class Config:
        json_schema_extra = {
            "example": {
                "message": "Mujhe software demo kavali",
                "session_id": "abc123"
            }
        }

class ChatResponse(BaseModel):
    response: str = Field(..., description="The multilingual assistant response.")
    audio: str = Field(default="", description="Base64 encoded MP3 audio stream.")

    class Config:
        json_schema_extra = {
            "example": {
                "response": "Sure, meeku demo arrange chestanu",
                "audio": "data:audio/mp3;base64,SUQzBAAA..."
            }
        }

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    Core interactive chat route.
    1. Retrieve and append the user message to the session memory.
    2. Request a conversational response from Groq.
    3. Append the response to session memory.
    4. Log the interaction as a JSON file.
    5. Synthesize Edge Neural TTS audio.
    6. Return the response text and base64 audio to the user.
    """
    message = request.message.strip()
    session_id = request.session_id.strip()

    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID cannot be empty.")

    try:
        # Add user's message to sliding memory window
        session_memory.add_message(session_id, "user", message)
        
        # Retrieve the updated history (up to last 10 messages)
        history = session_memory.get_history(session_id)
        
        # Query Groq to get a natural Hindi + Telugu + English response
        bot_response = await groq_service.get_response(history)
        
        # Add assistant's response to sliding memory window
        session_memory.add_message(session_id, "assistant", bot_response)
        
        # Log the conversation transcript as JSON in backend/logs/
        log_interaction(session_id, message, bot_response)
        
        # Generate high-fidelity neural audio
        audio_base64 = ""
        try:
            from app.services.tts_service import tts_service
            audio_base64 = await tts_service.synthesize_speech_base64(bot_response)
        except Exception as tts_err:
            print(f"Non-blocking Edge TTS synthesis error: {tts_err}")
            
        return ChatResponse(
            response=bot_response,
            audio=audio_base64
        )

    except ValueError as e:
        # Configuration issues, e.g., missing API Key
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        # Internal API or server failures
        raise HTTPException(status_code=500, detail=f"Failed to generate response: {str(e)}")

@router.get("/health")
async def health_endpoint():
    """
    Health check route to verify backend status.
    """
    return {"status": "healthy"}
