 Hello Micheal .For the next sunday meeting could you please focus on building an agentic Application for us .Please find here the requirement :Design and implement an Agentic AI web application . Use LangGraph
______________
UI & Navigation Requirements
1.	The website title must be:
“Habit Building Startup”
2.	Create a sidebar with the title:
“Navigation”
3.	In the sidebar, add a select box labeled:
“Choose a section”
Options:
o	About Us
o	FAQs
o	Submit Feedback
______________
About Us Section
4.	When About Us is selected:
o	Display 4 columns
o	Column headers:
	Ajay
	Jayant
	Taylor
	Michael
5.	Under each header, write a one-line description about the person.
______________
Feedback Section
6.	When Submit Feedback is selected, display a feedback form with:
o	Name (text input)
o	A greeting to the user and a prompt asking what question or feedback they have
o	A dropdown asking what kind of service they need:
	Marketing
	Engineering
	Consulting
o	A Submit button
7.	When the feedback is submitted:
o	Save the feedback to a database of your choice (SQLite, JSON, etc.)
______________
Chatbot (Home Page)
8.	On the Home page, implement a chatbot with the following behavior:
o	The assistant greets the user and asks how it can help
o	User input is sent to an LLM of your choice
o	The assistant responds to the user
o	If the LLM does not know the answer, the assistant must respond:
“I don’t know the answer.”
o	Include some functionality where LLM can do some tool calling and use some standard tool (FAQ tool --- Prepare a list of FAQ question) .Based on question user should be routed there 
o	Maintain conversation history between the user and assistant