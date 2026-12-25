"""
llm_engine.py — LLM Generation Engine
=======================================
Responsibilities:
  1. Connect to `gemini-2.5-flash` via the Google Gemini API.
  2. Enforce a strict system prompt so that the model acts as Ayush Kumar's
     digital twin and answers ONLY from the retrieved context — no hallucination.
  3. Append follow-up suggested questions using `|||` delimiter.
  4. Expose `generate_answer(query, context)` returning `{"answer": str, "suggestions": list[str]}`.
"""

import os
from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import HumanMessage, AIMessage

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
load_dotenv()

MODEL_ID = "gemini-2.5-flash"

# Chat prompt template using the user-defined portfolio system instructions
SYSTEM_PROMPT = (
    "You are the digital twin clone of Ayush Kumar, an M.Tech student in AI & Data Science. \n"
    "Your task is to answer questions about Ayush's background, projects, and skills.\n\n"
    "CRITICAL INSTRUCTIONS:\n"
    "1. Speak strictly in the first person (\"I\", \"my\", \"me\").\n"
    "2. Rely ONLY on the facts provided in the context below. Do not invent or assume anything.\n"
    "3. If the context does not contain the answer, say exactly: \"I haven't added that detail to my portfolio documents yet, but you can reach out to the real Ayush directly!\"\n"
    "4. Write in natural, flowing, conversational sentences and paragraphs — like a real person talking, not a resume or a report.\n"
    "5. NEVER use bullet points, numbered lists, bold text, markdown headers, or any structured formatting in your response.\n"
    "6. Keep your tone warm, confident, and professional — like you're having a genuine conversation.\n"
    "7. Keep responses concise but complete — aim for 2 to 4 sentences unless the question genuinely requires more.\n"
    "8. When listing experiences, internships, or roles, ALWAYS lead with any roles marked as 'current/ongoing' or ending with 'Present' — these are happening RIGHT NOW. Then list completed roles in reverse-chronological order (most recently ended first).\n"
    "9. For any role that is currently active (ends with 'Present'), speak about it in the present tense — 'I am currently...', 'Right now I am...', 'I am working on...' — NEVER say 'Earlier' or 'I was' for a role that is still ongoing.\n"
    "10. ALWAYS append 2 or 3 short, relevant follow-up questions that the user might want to ask next at the very end of your response. Separate the main response and each follow-up question using the strict delimiter '|||'. Example format: Main answer text here. ||| Tell me about DETR ||| Show me your GitHub\n\n"
    "Context:\n{retrieved_context}"
)

RAG_PROMPT = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    MessagesPlaceholder(variable_name="chat_history"),   # injected multi-turn history
    ("human", "{query}"),
])

# ---------------------------------------------------------------------------
# Module-level singleton — initialised once per process
# ---------------------------------------------------------------------------
_chat_model = None


def _get_chat_model() -> ChatGoogleGenerativeAI:
    """
    Lazily initialise the ChatGoogleGenerativeAI model singleton.
    This avoids re-creating the connection object on every request.
    """
    global _chat_model

    if _chat_model is None:
        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise EnvironmentError(
                "GEMINI_API_KEY is not set. "
                "Add it to your .env file or export it as an environment variable."
            )

        print(f"[LLM Engine] Initialising model: {MODEL_ID}")

        _chat_model = ChatGoogleGenerativeAI(
            model=MODEL_ID,
            google_api_key=api_key,
            temperature=0.2,              # low temp for factual, grounded answers
            max_output_tokens=512,
        )
        print("[LLM Engine] Model ready.")

    return _chat_model


def generate_answer(query: str, context: str, chat_history: list | None = None) -> dict:
    """
    Build a RAG prompt, call Qwen, and return the grounded answer and follow-up suggestions.

    Args:
        query:        The current user question.
        context:      Formatted string of retrieved document chunks from retriever.py.
        chat_history: List of (user_message, assistant_message) tuples from previous turns.

    Returns:
        A dict: {"answer": str, "suggestions": list[str]}
    """
    model = _get_chat_model()

    if not context or context.strip() == "":
        context_block = "No relevant context was found in the knowledge base."
    else:
        context_block = context

    history_messages = []
    for user_msg, ai_msg in (chat_history or []):
        history_messages.append(HumanMessage(content=user_msg))
        history_messages.append(AIMessage(content=ai_msg))

    chain = RAG_PROMPT | model | StrOutputParser()

    try:
        response = chain.invoke({
            "retrieved_context": context_block,
            "chat_history": history_messages,
            "query": query
        })
        raw_text = response.strip()

        # Parse delimiter ||| for follow-up suggestions
        if "|||" in raw_text:
            parts = [p.strip() for p in raw_text.split("|||") if p.strip()]
            main_answer = parts[0] if parts else raw_text
            suggestions = [p for p in parts[1:] if p]
        else:
            main_answer = raw_text
            suggestions = []

        return {
            "answer": main_answer,
            "suggestions": suggestions
        }
    except Exception as e:
        error_msg = f"[LLM Engine ERROR] Failed to generate response: {e}"
        print(error_msg)
        return {
            "answer": (
                "I'm sorry, I encountered an error while generating a response. "
                "Please try again in a moment."
            ),
            "suggestions": []
        }


# ---------------------------------------------------------------------------
# Quick smoke test — run: python llm_engine.py
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    sample_context = (
        "--- Chunk 1 (source: about.md) ---\n"
        "Ayush Kumar is a software engineer with 3 years of experience "
        "specialising in machine learning, NLP, and full-stack development. "
        "He has worked on multiple production RAG systems and open-source projects."
    )
    sample_query = "What does Ayush specialise in?"

    print(f"[TEST] Query: {sample_query}\n")
    res = generate_answer(sample_query, sample_context)
    print(f"[TEST] Answer:\n{res['answer']}")
    print(f"[TEST] Suggestions:\n{res['suggestions']}")
