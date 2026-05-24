# SwarBot AI: Multilingual Voice Assistant (हिन्दी + తెలుగు)

SwarBot AI is a production-quality, low-latency interactive voice bot web application that naturally conducts mixed Hindi, Telugu, and English support conversations. Powered by a high-performance **FastAPI** backend and a responsive **React (Vite + TailwindCSS)** frontend, the application utilizes browser-native Web Speech and SpeechSynthesis APIs for sub-second, zero-cost voice interactions driven by Groq's super-fast **Llama-3.3-70b-versatile** model.

## Architecture & System Flow

The system flows incrementally to achieve low latency, bypassing complex cloud or WebRTC setups:

```mermaid
graph TD
    A[User Speaks into Mic] -->|Web Speech API STT| B(Real-time Transcript on Frontend)
    B -->|POST /chat| C[FastAPI Backend Router]
    C -->|Manage Sliding Window Memory| D[Session Memory Manager]
    D -->|Inject Mandatory Prompt + 10 History turns| E[Groq API Service]
    E -->|Llama 3.3 70B Versatile| F[Assistant Text Response]
    F -->|Return JSON| C
    C -->|Save Conversation exchange| G[(JSON Logs backend/logs/)]
    C -->|Send Response| H[React App]
    H -->|Auto-Play Speech| I[SpeechSynthesis API TTS]
    I -->|Speak response to user| J[User Hears Bot Response]
```

## Core Features

- **Mixed Language Conversational Intelligence**: Responds fluidly in mixed Hindi, Telugu, and English (Hinglish/Telglish) exactly matching the user's natural speaking accent.
- **Sub-Second Latency**: Groq API integrations coupled with browser-native audio pipelines yield an extremely snappy, responsive call experience.
- **Session-Based Sliding Memory**: Automatically keeps the context of the last 10 messages for continuous, multi-turn conversations.
- **Structured JSON Logging**: Every interaction is automatically saved under `backend/logs/{session_id}.json` with full timestamps and context.
- **Premium Glassmorphic UI**: Styled using custom CSS and Tailwind with rich animations, mic status indicators, speaking visualizers, and responsive card sizing.
- **ngrok Deployable**: Equipped with a settings panel to easily insert local or public secure tunnels for instant mobile device testing.

---

## Installation & Setup

### Prerequisites
- **Python**: v3.8 or higher
- **Node.js**: v16 or higher
- **Groq API Key**: A valid API key from [Groq Console](https://console.groq.com/)

---

### Backend Configuration

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment and activate it:
   - **Windows (PowerShell)**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **macOS/Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Configure your `.env` file:
   Modify the `.env` file in the `backend/` directory to insert your Groq API key:
   ```env
   GROQ_API_KEY=your_actual_groq_api_key_here
   PORT=8000
   HOST=0.0.0.0
   ```

5. Run the FastAPI development server:
   ```bash
   python app/main.py
   or  uvicorn app.main:app --reload --port 8000 
   ```
   The backend will start at `http://localhost:8000`. You can access automated Swagger docs at `http://localhost:8000/docs`.

---

### Frontend Configuration

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will boot up at `http://localhost:5173`. Open this URL in Google Chrome or Microsoft Edge.

---

## ngrok Deployment Instructions

To demonstrate the application on a mobile device or a remote browser, you must deploy locally using **ngrok**. Because browser Web Speech APIs restrict microphone permissions strictly to secure contexts (**HTTPS**), ngrok's secure TLS tunnel is required.

1. Expose your FastAPI backend (Port 8000):
   ```bash
   ngrok http 8000
   ```
   *Copy the secure HTTPS forwarding URL (e.g., `https://xxxx.ngrok-free.app`).*

2. Expose your Vite frontend (Port 5173):
   ```bash
   ngrok http 5173
   ```
   *Copy the secure HTTPS forwarding URL for the frontend.*

3. Open the frontend HTTPS URL on your mobile phone or target test browser.
4. Click the **Settings Gear (top right)** on the SwarBot dashboard.
5. Paste the secure **Backend HTTPS Forwarding URL** (from step 1) and click **Apply URL**.
6. Grant microphone permission when prompted, select your speech input mode, and speak!

---

## Technical Specifications

### Mandatory Prompts & Constraints
The agent adheres to the exact system prompt rules:
- Speaks naturally in mixed Hindi + Telugu + English.
- Responses are kept under 2 sentences and are concise.
- Remembers context up to the last 10 messages.

### JSON Logging Structure
Log files are located in `backend/logs/sess_[id].json` in the format:
```json
[
  {
    "timestamp": "2026-05-23T17:08:37.296546",
    "session_id": "sess_x1y2z3",
    "user_message": "Mujhe software demo kavali",
    "bot_response": "Sure, meeku demo arrange chestanu"
  }
]
```

---

## Future Improvements

1. **Adaptive Language Auto-Detection**: Implement server-side lightweight spoken language models to dynamically switch browser STT input language code.
2. **WebSocket Audio Streaming**: Support real-time raw PCM chunk streaming to reduce browser recording buffers.
3. **Advanced Voice Styling**: Integration with Edge TTS custom voices or ElevenLabs for hyper-realistic local accent models.
