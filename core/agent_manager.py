import os
from dotenv import load_dotenv
from functools import partial

from core.llm_clients.abstract_llm_client import AbstractLangchainLLMClient
from core.llm_clients.gemini_langchain_client import GeminiLangchainClient
from core.llm_clients.openai_langchain_client import OpenAILangchainClient

from agents.faq_agent import Agent, faq_tool, AgentState
from langchain_core.tools import StructuredTool

from langgraph.graph import StateGraph
from langgraph.checkpoint.sqlite import SqliteSaver

load_dotenv()

def get_llm_client() -> AbstractLangchainLLMClient:
    llm_provider = os.getenv("LLM_PROVIDER", "gemini").lower()
    if llm_provider == "openai":
        return OpenAILangchainClient()
    elif llm_provider == "gemini":
        return GeminiLangchainClient()
    else:
        raise ValueError(f"Unsupported LLM_PROVIDER: {llm_provider}")

def get_agent():
    llm_client = get_llm_client()
    
    def _faq_tool_wrapper(question: str) -> str:
        return faq_tool(question, llm_client)

    faq_structured_tool = StructuredTool.from_function(
        func=_faq_tool_wrapper,
        name="faq_tool",
        description="A tool to answer frequently asked questions. It uses an LLM to semantically match the user's question to known FAQs."
    )

    faq_agent_instance = Agent(llm_client, [faq_structured_tool])

    workflow = faq_agent_instance._build_graph_definition()

    import sqlite3
    from core.db import DB_PATH
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    memory = SqliteSaver(conn)

    app = workflow.compile(checkpointer=memory)
    
    print(f"DEBUG: Type of object returned by get_agent(): {type(app)}") # Debug print
    
    return app