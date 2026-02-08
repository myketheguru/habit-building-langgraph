from typing import List, Any, Sequence

from langchain_core.messages import BaseMessage
from langchain_core.tools import BaseTool
from langchain_openai import ChatOpenAI

from .abstract_llm_client import AbstractLangchainLLMClient

class OpenAILangchainClient(AbstractLangchainLLMClient):
    def __init__(self, model_name: str = "gpt-4o", temperature: float = 0.0):
        self._llm = ChatOpenAI(model=model_name, temperature=temperature)
        self._model_name = model_name

    def invoke(self, messages: Sequence[BaseMessage], **kwargs: Any) -> BaseMessage:
        return self._llm.invoke(messages, **kwargs)

    def bind_tools(self, tools: List[BaseTool], **kwargs: Any) -> Any:
        return self._llm.bind_tools(tools, **kwargs)

    @property
    def model_name(self) -> str:
        return self._model_name
