import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes.chat import router as chat_router

app = FastAPI(
    title="Multilingual Voice Bot Backend",
    description="Hindi + Telugu AI voice bot using FastAPI and Groq API",
    version="1.0.0"
)

# CORS configuration
# Allows requests from Vite React app (usually localhost:5173) and local tunnels (like ngrok)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Open to all origins for easy ngrok local deployment
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(chat_router)

@app.get("/")
async def root():
    return {
        "message": "Multilingual Voice Bot Backend is running successfully!",
        "docs": "/docs",
        "health": "/health"
    }

if __name__ == "__main__":
    # Standard startup options
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
