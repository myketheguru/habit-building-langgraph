import os
from typing import TypedDict, Annotated, Sequence
import operator
from langchain_core.messages import BaseMessage, HumanMessage, ToolMessage
from langgraph.graph import StateGraph, END, START
from langgraph.prebuilt import ToolNode
from dotenv import load_dotenv

load_dotenv()

# Removed @tool decorator
def faq_tool(question: str, llm_client) -> str: # faq_tool now accepts llm_client
    """A tool to answer frequently asked questions.
    It uses an LLM to semantically match the user's question to known FAQs."""
    faqs = {
        "what is the pricing?": "The pricing is $10/month.",
        "how do I cancel my subscription?": "You can cancel your subscription in the settings page.",
        "what is your refund policy?": "We offer a 30-day money-back guarantee.",
    }
    
    # Use the provided llm_client
    llm = llm_client
    
    faq_keys = list(faqs.keys())
    
    prompt = f"""Given the user's question: "{question}"
    Which of the following FAQ topics does it most closely relate to?
    Topics: {', '.join(faq_keys)}
    
    Respond with only the exact topic string, or "None" if it does not closely relate to any of the topics.
    """
    
    response = llm.invoke(prompt)
    
    # Handle cases where response.content might be a list
    response_content_str = ""
    if isinstance(response.content, list):
        response_content_str = "".join([part.text if hasattr(part, 'text') else str(part) for part in response.content])
    else:
        response_content_str = response.content
        
    matched_topic = response_content_str.strip().lower()
    
    if matched_topic in faqs:
        return faqs[matched_topic]
    else:
        return "I don't know the answer."

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]

class Agent:
    def __init__(self, llm_client, tools: list): # Accept llm_client and tools in constructor
        self.llm_client = llm_client
        self.tools = tools # Use the tools passed to the agent
        # self.graph = self._build_graph() # Graph is no longer built here

    def _build_graph_definition(self): # New method to return graph definition
        workflow = StateGraph(AgentState)
        
        tool_node = ToolNode(self.tools) # Use self.tools

        workflow.add_node("agent", self._call_model)
        workflow.add_node("tools", tool_node)

        workflow.add_conditional_edges(
            "agent",
            self._should_continue,
            {"tools": "tools", END: END}
        )

        workflow.add_edge("tools", "agent")
        workflow.add_edge(START, "agent")
        
        return workflow # Return the workflow definition, not compiled

    def _call_model(self, state):
        messages = state["messages"]
        model = self.llm_client.bind_tools(self.tools) # Use self.llm_client and self.tools
        response = model.invoke(messages)
        return {"messages": [response]}

    def _should_continue(self, state):
        messages = state["messages"]
        last_message = messages[-1]
        if not last_message.tool_calls:
            return END
        else:
            return "tools"

    # Removed: run method
    # def run(self, query, history):
    #     return self.graph.stream(
    #         {"messages": history},
    #         {"recursion_limit": 150},
    #     )
