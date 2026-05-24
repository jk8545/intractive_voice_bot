import re
import base64
import edge_tts

class EdgeTTSService:
    def __init__(self):
        # Microsoft Azure Neural Indian voices (studio-quality)
        self.voice_hindi = "hi-IN-SwaraNeural"     # Clear, polite Indian Female Hindi voice
        self.voice_telugu = "te-IN-ShrutiNeural"   # Clear, natural Indian Female Telugu voice
        self.voice_english = "en-IN-NeerjaNeural"  # Professional Indian Female English voice

    def detect_voice(self, text: str) -> str:
        """
        Dynamically scan characters to select the appropriate Indian neural voice.
        """
        # 1. Check for Telugu script characters
        if re.search(r"[\u0c00-\u0c7f]", text):
            return self.voice_telugu
            
        # 2. Check for Devanagari (Hindi) script characters
        if re.search(r"[\u0900-\u097f]", text):
            return self.voice_hindi
            
        # 3. Fallback to NeerjaNeural (Indian English) which reads Romanized Hinglish/Telglish beautifully!
        return self.voice_english

    async def synthesize_speech_base64(self, text: str) -> str:
        """
        Synthesizes text into high-fidelity MP3 bytes and encodes it as a base64 Data URI.
        """
        if not text:
            return ""

        voice = self.detect_voice(text)
        
        try:
            communicate = edge_tts.Communicate(text, voice)
            audio_bytes = b""
            
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    audio_bytes += chunk["data"]
            
            if not audio_bytes:
                return ""
                
            base64_audio = base64.b64encode(audio_bytes).decode("utf-8")
            return f"data:audio/mp3;base64,{base64_audio}"
            
        except Exception as e:
            print(f"Edge TTS Synthesis Failed: {e}")
            return ""

tts_service = EdgeTTSService()
