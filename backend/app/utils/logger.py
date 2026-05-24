import os
import json
from datetime import datetime

# Define logs path relative to backend directory
LOGS_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "logs")

def ensure_logs_dir():
    """Ensure the logs directory exists."""
    if not os.path.exists(LOGS_DIR):
        os.makedirs(LOGS_DIR)

def log_interaction(session_id: str, user_message: str, bot_response: str) -> None:
    """
    Log a single chat interaction.
    Appends the interaction to backend/logs/{session_id}.json as a list.
    """
    ensure_logs_dir()
    
    log_entry = {
        "timestamp": datetime.utcnow().isoformat(),
        "session_id": session_id,
        "user_message": user_message,
        "bot_response": bot_response
    }
    
    session_log_path = os.path.join(LOGS_DIR, f"{session_id}.json")
    
    interactions = []
    
    # Load existing interactions if the session log exists
    if os.path.exists(session_log_path):
        try:
            with open(session_log_path, "r", encoding="utf-8") as f:
                content = f.read()
                if content.strip():
                    interactions = json.loads(content)
        except Exception as e:
            print(f"Error reading log file {session_log_path}: {e}")
            # If corrupted, start a new list
            interactions = []
            
    interactions.append(log_entry)
    
    # Write back to session log file
    try:
        with open(session_log_path, "w", encoding="utf-8") as f:
            json.dump(interactions, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(f"Error writing log file {session_log_path}: {e}")
