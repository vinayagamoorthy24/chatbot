from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ollama
import re
from pathlib import Path
from typing import List, Optional

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------- CONFIG --------

import json
import os

# -------- DATA PERSISTENCE --------

# Use absolute path relative to this file
BASE_DIR = Path(__file__).parent
PROFILE_FILE = BASE_DIR / "user_profile.json"

class UserProfileManager:
    def __init__(self):
        self.data = {"name": None, "facts": {}}
        self.load()

    def load(self):
        if os.path.exists(PROFILE_FILE):
            try:
                with open(PROFILE_FILE, "r") as f:
                    self.data = json.load(f)
            except Exception as e:
                print(f"⚠️ Failed to load profile: {e}")

    def save(self):
        try:
            with open(PROFILE_FILE, "w") as f:
                json.dump(self.data, f, indent=2)
        except Exception as e:
            print(f"⚠️ Failed to save profile: {e}")

    def get_name(self):
        return self.data.get("name")

    def set_name(self, name):
        self.data["name"] = name
        self.save()

    def clear(self):
        self.data = {"name": None, "facts": {}}
        self.save()

profile_manager = UserProfileManager()

# SYSTEM PROMPT (Core Personality)
SYSTEM_PROMPT = """
You are an intelligent, concise AI assistant.
Answer clearly and helpfully.
IMPORTANT: You MUST maintain continuity. Reference previous messages in the conversation history to provide contextual answers.
Do not mention that you are a language model.
Use provided documents when relevant for factual grounding.
"""

DOC_PATH = BASE_DIR / "data" / "knowledge.txt"

# In-memory conversation (Global state for current session)
conversation_history = []
# user_profile = {
#     "name": None
# } # Removed, now managed by UserProfileManager

# -------- MODELS --------

class Settings(BaseModel):
    appearance: str = "dark"
    language: str = "English"
    responseLength: str = "medium"
    toneStyle: str = "professional"
    userName: str = ""
    userRole: str = ""
    memoryEnabled: bool = True
    aboutMe: str = ""
    respondHow: str = ""
    systemPromptOverride: str = ""
    model: str = "llama3"

class ChatRequest(BaseModel):
    message: str
    settings: Settings
    history: Optional[List[dict]] = None

# -------- HELPERS --------

def load_docs():
    """Loads knowledge from local text file for RAG."""
    if DOC_PATH.exists():
        return DOC_PATH.read_text(encoding="utf-8")
    return ""

def extract_name(message: str):
    """Extracts a name using regex patterns."""
    if not message: return None
    
    # 1. Broad regex for "I am X", "My name is X", etc.
    patterns = [
        r"(?:my name is|i am|i'm|call me|this is)\s+([a-zA-Z0-9\s\.]+)",
        r"(?:it's|its)\s+([a-zA-Z0-9\s]+)"
    ]
    
    for pattern in patterns:
        match = re.search(pattern, message, re.IGNORECASE)
        if match:
            candidate = match.group(1).strip().strip('.')
            if len(candidate.split()) <= 3 and len(candidate) > 1: 
                # Check against blacklist
                if candidate.lower() not in ["me", "unknown", "nothing", "someone", "here", "there"]:
                    return candidate.title()
    
    # 2. Heuristic for single word responses
    # Blacklist common greetings and short words that aren't names
    blacklist = {
        "hello", "hi", "hey", "hola", "yo", "greetings", "thanks", "thank", 
        "ok", "okay", "yes", "no", "yep", "nope", "sure", "cool", "wow",
        "help", "bye", "goodbye", "good", "bad", "maybe", "please", "sorry"
    }
    
    stripped = message.strip().strip('.')
    if ' ' not in stripped and len(stripped) > 2 and len(stripped) < 15:
        if stripped.lower() not in blacklist:
            return stripped.title()

    return None

def build_dynamic_system_prompt(settings: Settings):
    """Constructs the system prompt based on user settings."""
    if settings.systemPromptOverride:
        return settings.systemPromptOverride

    prompt = f"You are an intelligent AI assistant. Current Tone: {settings.toneStyle}. Desired Response Length: {settings.responseLength}."
    
    # We still use settings.userName as a fallback or if manually set in settings
    if settings.userName:
        prompt += f"\nThe user's name is {settings.userName}."
    elif profile_manager.get_name(): # Changed from user_profile["name"]
        pass # Will be handled by the explicit fact slot

    if settings.userRole:
        prompt += f"\nThe user's role is {settings.userRole}."
    if settings.aboutMe:
        prompt += f"\nInformation about the user: {settings.aboutMe}"
    if settings.respondHow:
        prompt += f"\nSpecific instructions on how to respond: {settings.respondHow}"
    
    # Append the static prompt rules
    prompt += "\n" + SYSTEM_PROMPT
    return prompt

def is_asking_name(message: str) -> bool:
    """Detects if the user is asking for their name."""
    msg = message.lower()
    return any(phrase in msg for phrase in ["what is my name", "who am i", "do you know my name", "whats my name"])

# -------- ROUTE --------

@app.get("/models")
async def get_models():
    """Fetches available local models from Ollama."""
    try:
        data = ollama.list()
        # Newer ollama-python versions return a ListResponse object
        # which can be iterated or accessed via .models
        models = getattr(data, 'models', data)
        return {"models": [getattr(m, 'model', getattr(m, 'name', str(m))) for m in models]}
    except Exception as e:
        print(f"⚠️ Model List Error: {e}")
        return {"models": ["llama3"]}

@app.post("/chat")
async def chat(req: ChatRequest):
    docs = load_docs()
    settings = req.settings
    global conversation_history
    
    # 0. Context Management (Stateless Priority)
    # Ideally, frontend sends full history. If not, fallback to global session.
    # We will use this 'context' list for the LLM to see what happened before.
    if req.history is not None:
        conversation_context = req.history
        # Sync global for good measure (for /restore compatibility)
        conversation_history = req.history
    else:
        conversation_context = conversation_history

    msg = req.message.strip()
    msg_lower = msg.lower()
    reply = ""

    # --- 1. INTENT: SET NAME ---
    # Enhanced pattern detection for setting name
    name_detected = None
    if "my name is" in msg_lower:
        name_detected = msg_lower.split("my name is", 1)[-1].strip(" .!?")
    elif "i am " in msg_lower:
        name_detected = msg_lower.split("i am ", 1)[-1].strip(" .!?")
    elif msg_lower.startswith("iam "):
        name_detected = msg_lower.split("iam ", 1)[-1].strip(" .!?")
    elif msg_lower.startswith("i'm "):
        name_detected = msg_lower.split("i'm ", 1)[-1].strip(" .!?")

    if name_detected:
        # Extra check: if it's just "me" or something silly, ignore
        if len(name_detected.split()) <= 3 and name_detected.lower() not in ["me", "nothing", "human"]:
            name = name_detected.title()
            profile_manager.set_name(name)
            reply = f"Nice to meet you, {name}! I've updated your profile."
            print(f"--- Hard Set Name: {name} ---")

    # --- 2. INTENT: GET NAME ---
    elif (
        "what is my name" in msg_lower
        or "whats my name" in msg_lower
        or "what's my name" in msg_lower
        or "who am i" in msg_lower
        or msg_lower == "my name?"
    ):
        name = profile_manager.get_name() # Read from disk
        if name:
            reply = f"Your name is {name}."
        else:
            reply = "I don't know your name yet. You can tell me by saying 'My name is...'."
        print(f"--- Hard Get Name: {name} ---")

    # --- 3. LLM GENERATION (If no hard intent matched) ---
    if not reply:
        # Build prompt
        full_system_prompt = build_dynamic_system_prompt(settings)
        
        # Fact lock (Load from disk)
        current_name = profile_manager.get_name() or (settings.userName if settings.userName else "Unknown")
        fact_system_message = f"Known user facts:\n- Name: {current_name}\nRules:\n- If asked for the user's name, answer directly from Known user facts."

        messages = [
            {"role": "system", "content": full_system_prompt},
            {"role": "system", "content": fact_system_message}
        ]

        if docs:
            messages.append({"role": "system", "content": f"Reference Document Context:\n{docs}"})

        # CRITICAL: Append the conversation context (history)
        if settings.memoryEnabled:
            # conversation_context contains objects like {"role": "user", "content": "..."}
            # We append them to the 'messages' list for Ollama
            messages.extend(conversation_context)
        
        # Finally, append the active message
        messages.append({"role": "user", "content": req.message})

        print(f"--- LLM Chat: {req.message[:30]}... | Name: {current_name} | Context: {len(conversation_context)} turns ---")

        try:
            response = ollama.chat(model=settings.model, messages=messages)
            # Newer ollama-python versions return a ChatResponse object
            # Access content via .message.content
            reply = getattr(response.message, 'content', str(response.message))
        except Exception as e:
            print(f"⚠️ API Error: {e}")
            return {"reply": f"⚠️ **Backend Error**: {str(e)}"}

    # --- FINAL: UPDATE HISTORY ---
    # We update the global history just in case, but really the frontend tracks it.
    if settings.memoryEnabled:
        conversation_history.append({"role": "user", "content": req.message})
        conversation_history.append({"role": "assistant", "content": reply})

    return {"reply": reply}


@app.post("/clear")
async def clear_history():
    """Wipes the current global conversation history."""
    global conversation_history
    conversation_history = []
    # Note: We probably SHOULD NOT clear the name profile on clear history, 
    # unless it's a "Factory Reset". Let's keep the profile for now to be "sticky".
    # If user wants a full wipe, we can add a specific method.
    print("--- Memory Cleared (Profile Retained) ---")
    return {"message": "Memory cleared"}

@app.post("/restore")
async def restore_history(history: List[dict]):
    """Syncs backend memory with a provided list of messages and re-learns facts."""
    global conversation_history
    
    conversation_history = history
    
    # Re-scan history for facts (Names)
    for msg in history:
        if msg.get("role") == "user":
            found = extract_name(msg.get("content", ""))
            if found:
                profile_manager.set_name(found)
                
    print(f"--- Memory Restored ({len(history)} turns) | Known Name: {profile_manager.get_name()} ---")
    return {"message": f"Restored {len(history)} messages"}
