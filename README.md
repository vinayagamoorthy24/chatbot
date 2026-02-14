# AI Assistant - Intelligent Local Chatbot 🤖

A premium, high-performance local AI chatbot built with a modern stack. This project demonstrates a seamless integration between a React-based interactive UI and a FastAPI backend powered by local Large Language Models (LLMs) via Ollama.

## ✨ Features

- **🧠 Local Intelligence**: Powered by Ollama (Llama 3), keeping your data 100% private and local.
- **🤖 Living Robot UI**: A dynamic, state-aware robot assistant that tracks mouse movement and displays emotional states (Idle, Thinking, Happy, Listening).
- **📝 Smart Persistence**: Remembers your name and specific facts about you across sessions.
- **🎙️ Voice Interaction**: Built-in speech recognition for hands-free chatting.
- **💾 RAG Ready**: Supports Retrieval-Augmented Generation through a local knowledge base (`knowledge.txt`).
- **🎨 Premium Design**: Modern dark-mode interface with glassmorphism, smooth animations, and code syntax highlighting.
- **📋 Management Tools**: Export chat history, clear memory, and full control over AI personality settings.

## 🛠️ Technology Stack

- **Frontend**: React 19, Tailwind CSS, Lucide Icons, React Markdown.
- **Backend**: FastAPI (Python 3.10+), Pydantic.
- **LLM Engine**: Ollama (Llama 3).
- **Data**: JSON-based persistence for user profiles.

## 📂 Project Structure

```text
ChatBot/
├── frontend/           # React application
│   ├── src/
│   │   ├── components/ # LivingRobot, Settings, etc.
│   │   ├── App.js      # Main logic
│   │   └── App.css     # Premium styling
├── backend/            # FastAPI application
│   ├── main.py         # Core logic & Ollama integration
│   ├── data/           # Knowledge base for RAG
│   └── user_profile.json
├── .gitignore          # Professional cleanup rules
└── README.md           # You are here
```

## 🚀 Getting Started

### 1. Prerequisites
- Install [Ollama](https://ollama.com/)
- Install [Node.js](https://nodejs.org/)
- Install [Python 3.10+](https://www.python.org/)

### 2. Prepare the LLM
Open your terminal and pull the Llama 3 model:
```bash
ollama pull llama3
```

### 3. Setup Backend
```bash
cd backend
python -m venv .venv
# Windows
.\.venv\Scripts\activate
# Install deps
pip install -r requirements.txt
# Run
uvicorn main:app --reload --port 8000
```

### 4. Setup Frontend
```bash
cd frontend
npm install
npm start
```
The app will be available at `http://localhost:3000`.

## 🛡️ Privacy & Security
This project is designed with a **Privacy-First** approach. No data is sent to external APIs (OpenAI, Anthropic, etc.). All inference happens on your hardware.

## 📝 License
This project is for educational and showcase purposes.
