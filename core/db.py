import os
import sqlite3
from langchain_core.messages import HumanMessage, AIMessage

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "feedback.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY,
            name TEXT,
            feedback_text TEXT,
            service_needed TEXT
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS chat_history (
            id INTEGER PRIMARY KEY,
            session_id TEXT,
            session_name TEXT,
            role TEXT,
            content TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    # Add session_name column if it doesn't exist
    c.execute("PRAGMA table_info(chat_history)")
    columns = [col[1] for col in c.fetchall()]
    if 'session_name' not in columns:
        c.execute("ALTER TABLE chat_history ADD COLUMN session_name TEXT")
    conn.commit()
    conn.close()

def add_feedback(name, feedback_text, service_needed):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO feedback (name, feedback_text, service_needed) VALUES (?, ?, ?)",
              (name, feedback_text, service_needed))
    conn.commit()
    conn.close()

def save_chat_message(session_id, role, content, session_name=None):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    if session_name:
        c.execute("INSERT INTO chat_history (session_id, session_name, role, content) VALUES (?, ?, ?, ?)",
                  (session_id, session_name, role, content))
    else:
        c.execute("INSERT INTO chat_history (session_id, role, content) VALUES (?, ?, ?)",
                  (session_id, role, content))
    conn.commit()
    conn.close()

def load_chat_history(session_id):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT role, content FROM chat_history WHERE session_id = ? ORDER BY timestamp", (session_id,))
    messages = []
    for role, content in c.fetchall():
        if role == "human":
            messages.append(HumanMessage(content=content))
        elif role == "ai":
            messages.append(AIMessage(content=content))
    conn.close()
    return messages

def get_all_chat_sessions():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    # Get the first message of each session to use as a session name
    c.execute("""
        SELECT session_id, MIN(timestamp), content
        FROM chat_history
        WHERE role = 'human'
        GROUP BY session_id
        ORDER BY MIN(timestamp) DESC
    """)
    sessions = []
    for session_id, _, content in c.fetchall():
        sessions.append({"session_id": session_id, "name": content[:50] + "..." if len(content) > 50 else content})
    conn.close()
    return sessions

def delete_chat_session(session_id):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM chat_history WHERE session_id = ?", (session_id,))
    conn.commit()
    conn.close()

def update_session_name(session_id, new_session_name):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("UPDATE chat_history SET session_name = ? WHERE session_id = ?",
              (new_session_name, session_id))
    conn.commit()
    conn.close()
