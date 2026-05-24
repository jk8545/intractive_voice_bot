from typing import List, Dict, Any

class SessionMemoryManager:
    def __init__(self, max_history: int = 10):
        self.max_history = max_history
        self._sessions: Dict[str, List[Dict[str, str]]] = {}

    def get_history(self, session_id: str) -> List[Dict[str, str]]:
        """
        Retrieve the conversation history for a given session ID.
        """
        if session_id not in self._sessions:
            self._sessions[session_id] = []
        return self._sessions[session_id]

    def add_message(self, session_id: str, role: str, content: str) -> None:
        """
        Add a message to the session's history, maintaining a maximum size.
        """
        if session_id not in self._sessions:
            self._sessions[session_id] = []
        
        self._sessions[session_id].append({
            "role": role,
            "content": content
        })
        
        # Keep only the last max_history messages
        if len(self._sessions[session_id]) > self.max_history:
            self._sessions[session_id] = self._sessions[session_id][-self.max_history:]

    def clear_session(self, session_id: str) -> None:
        """
        Clear memory for a specific session.
        """
        if session_id in self._sessions:
            self._sessions[session_id] = []

# Single instance of the session memory manager
session_memory = SessionMemoryManager(max_history=10)
