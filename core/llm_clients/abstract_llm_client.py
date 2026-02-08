from abc import ABC, abstractmethod
from typing import List, Dict, Union, Optional, Any, Sequence

from langchain_core.messages import BaseMessage
from langchain_core.tools import BaseTool

class AbstractLangchainLLMClient(ABC):
    """Abstract Base Class for Langchain LLM clients."""

    @abstractmethod
    def invoke(self, messages: Sequence[BaseMessage], **kwargs: Any) -> BaseMessage:
        """Invoke the LLM with a sequence of messages."""
        pass

    @abstractmethod
    def bind_tools(self, tools: List[BaseTool], **kwargs: Any) -> Any:
        """Bind tools to the LLM."""
        pass

    @property
    @abstractmethod
    def model_name(self) -> str:
        """Return the name of the model."""
        pass