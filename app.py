import streamlit as st
import uuid
from langchain_core.messages import HumanMessage, AIMessage

from core.db import init_db, add_feedback, save_chat_message, load_chat_history, get_all_chat_sessions, delete_chat_session, update_session_name
from core.agent_manager import get_agent

def main():
    st.set_page_config(page_title="Habit Building Startup", layout="wide")

    st.title("Habit Building Startup")

    with st.sidebar:
        st.header("Navigation")
        section = st.selectbox("Choose a section", ["Home", "About Us", "FAQs", "Submit Feedback"])

        st.header("Chat Sessions")
        if st.button("New Chat"):
            st.session_state.session_id = str(uuid.uuid4())
            st.session_state.messages = [] # Clear messages for new chat
            st.session_state.current_chat_name = "New Chat" # Default name for new chat
            st.rerun()

        sessions = get_all_chat_sessions()
        
        # List existing chat sessions
        for sess in sessions:
            if st.button(sess["name"], key=f"load_{sess['session_id']}"):
                st.session_state.session_id = sess["session_id"]
                st.session_state.messages = load_chat_history(sess["session_id"])
                st.session_state.current_chat_name = sess["name"]
                st.rerun()
        
    if section == "Home":
        # Ensure session_id and current_chat_name are initialized for the main chat area
        if "session_id" not in st.session_state:
            st.session_state.session_id = str(uuid.uuid4())
            st.session_state.current_chat_name = "New Chat"
            st.session_state.messages = [] # Ensure messages are empty for a truly new chat

        # Display current chat name and delete button
        col1, col2 = st.columns([0.8, 0.2])
        with col1:
            st.header(st.session_state.get("current_chat_name", "Chatbot"))
        with col2:
            # Only show if a chat is active and has messages (i.e., not a brand new, empty chat)
            if st.session_state.get("session_id") and st.session_state.get("current_chat_name") != "New Chat":
                if st.button("Delete Chat", key="delete_current_chat_main_ui"):
                    delete_chat_session(st.session_state.session_id)
                    # After deleting, start a new chat
                    st.session_state.session_id = str(uuid.uuid4())
                    st.session_state.messages = []
                    st.session_state.current_chat_name = "New Chat"
                    st.rerun()
        
        # Load chat history for display
        if not st.session_state.messages:
            st.session_state.messages = load_chat_history(st.session_state.session_id)
            if not st.session_state.messages: # If no history, add initial AI message
                initial_message = AIMessage(content="Hello! How can I help you today?")
                st.session_state.messages.append(initial_message)
                save_chat_message(st.session_state.session_id, "ai", initial_message.content, st.session_state.current_chat_name)

        for msg in st.session_state.messages:
            st.chat_message(msg.type).write(msg.content)

        if prompt := st.chat_input():
            # If it's the first human message in a new chat, update session_name
            if len(st.session_state.messages) == 1 and st.session_state.messages[0].type == "ai":
                st.session_state.current_chat_name = prompt[:50] + "..." if len(prompt) > 50 else prompt
                # Update the session_name for the initial AI message as well
                update_session_name(st.session_state.session_id, st.session_state.current_chat_name)

            st.session_state.messages.append(HumanMessage(content=prompt))
            save_chat_message(st.session_state.session_id, "human", prompt, st.session_state.current_chat_name)
            st.chat_message("user").write(prompt)
            
            agent_app = get_agent() # Get the StatefulGraph
            
            full_response = ""
            with st.chat_message("assistant"):
                message_placeholder = st.empty()
                # Pass only the current human message to the graph, it will load previous state
                response_stream = agent_app.stream(
                    {"messages": [HumanMessage(content=prompt)]},
                    config={"configurable": {"thread_id": st.session_state.session_id}}
                )
                
                for chunk in response_stream:
                    # LangGraph returns the full state at each step. We need to extract the new message.
                    if "messages" in chunk:
                        # Get the last message from the updated state
                        new_message = chunk["messages"][-1]
                        if new_message.type == "ai": # Only append AI messages from the graph output
                            full_response += new_message.content
                            message_placeholder.markdown(full_response + "▌")
                message_placeholder.markdown(full_response)
            st.session_state.messages.append(AIMessage(content=full_response))
            save_chat_message(st.session_state.session_id, "ai", full_response, st.session_state.current_chat_name)


    elif section == "About Us":
        st.header("About Us")
        st.write("Meet the team behind the Habit Building Startup.")
        
        col1, col2, col3, col4 = st.columns(4)
        
        with col1:
            st.subheader("Ajay")
            st.write("Super goal and detail oriented with a growth mindset. He also seems like a great guy and a good leader")
            
        with col2:
            st.subheader("Jayant")
            st.write("Very hardworking and a great leader. Always tries to improve himself and needs to constantly be around people that push him to be better")

        with col3:
            st.subheader("Taylor")
            st.write("Taylor is a goofball. But also super hardworking so you never really know what you get lol. But she's a team player and a good friend")
            
        with col4:
            st.subheader("Michael")
            st.write("I can't talk about this guy.")

    elif section == "FAQs":
        st.header("Frequently Asked Questions")
        st.write("Here are some frequently asked questions:")
        st.subheader("What is the pricing?")
        st.write("The pricing is $10/month.")
        st.subheader("How do I cancel my subscription?")
        st.write("You can cancel your subscription in the settings page.")
        st.subheader("What is your refund policy?")
        st.write("We offer a 30-day money-back guarantee.")


    elif section == "Submit Feedback":
        st.header("Submit Feedback")
        
        with st.form(key='feedback_form'):
            name = st.text_input("Name")
            st.write(f"Hello {name}, what question or feedback do you have?")
            feedback_text = st.text_area("Your feedback")
            service_needed = st.selectbox("What kind of service do you need?", ["Marketing", "Engineering", "Consulting"])
            submit_button = st.form_submit_button(label='Submit')
            
            if submit_button:
                add_feedback(name, feedback_text, service_needed)
                st.success("Thank you for your feedback!")

if __name__ == "__main__":
    init_db()
    main()