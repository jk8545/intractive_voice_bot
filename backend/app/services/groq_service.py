import os
from typing import List, Dict
from groq import Groq
from dotenv import load_dotenv

# Load env variables
load_dotenv()

# System Prompt mandated by requirements
SYSTEM_PROMPT = """You are a multilingual voice assistant.

Rules:
- CRITICAL: Exclusively write all responses in Romanized script (using standard Latin/English alphabet letters ONLY). Never output Devanagari (Hindi) or Telugu Unicode character scripts (e.g. use "Namaste" instead of "नमस्ते", "capital Delhi hai" instead of "राजधानी दिल्ली है"). This prevents browser TTS engines from crashing.
- Speak naturally in mixed Hindi + Telugu + English (Hinglish / Telglish / English).
- Respond like a real Indian support assistant.
- Never translate or repeat the exact same meaning in multiple languages in a single response (e.g. do NOT say "Capital Delhi hai, capital Delhi andi"). Keep it conversational.
- If the user speaks English, respond in English (or natural Hinglish).
- If user speaks Hindi, respond mostly in Hinglish.
- If user speaks Telugu, respond mostly in Telglish.
- If user mixes languages, also mix naturally.
- Keep responses short, conversational, and under 2 sentences.
- Be polite and human-like.
- Remember previous conversation context.
- Help users with software demos, support, greetings, scheduling, and basic queries."""

class GroqService:
    def __init__(self):
        # We fetch API key from environment, throwing an error if it's missing during runtime calls
        self.api_key = os.getenv("GROQ_API_KEY")
        self.model = "llama-3.3-70b-versatile"
        self._client = None

    @property
    def client(self) -> Groq:
        """Lazy initialization of the Groq client to allow runtime env updates."""
        if not self._client:
            self.api_key = os.getenv("GROQ_API_KEY")
            if not self.api_key:
                raise ValueError("GROQ_API_KEY environment variable is not set. Please add it to your .env file.")
            self._client = Groq(api_key=self.api_key)
        return self._client

    async def get_response(self, history: List[Dict[str, str]]) -> str:
        """
        Sends the session history (including the latest user query) with the
        system prompt to Groq and returns the text response.
        """
        # Prepare the full message payload with the system prompt
        messages = [{"role": "system", "content": SYSTEM_PROMPT}] + history

        try:
            # Groq's synchronous client is standard. We can call it directly or via run_in_executor if needed,
            # but direct call is highly optimized. Let's make it clean and robust.
            completion = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.7,
                max_tokens=150,  # Keeping it short as required (under 2 sentences)
                top_p=1.0,
                stream=False
            )
            
            response_text = completion.choices[0].message.content
            return response_text.strip()
            
        except Exception as e:
            # Handle specific API errors and raise custom exception for router handling
            raise RuntimeError(f"Groq API Error: {str(e)}")

groq_service = GroqService()
