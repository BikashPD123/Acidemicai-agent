import logging
from typing import Optional
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

from app.config import settings
from app.services.vector_store import search_documents

logger = logging.getLogger(__name__)


def get_llm(model: Optional[str] = None, temperature: float = 0.7) -> ChatGoogleGenerativeAI:
    """Get a Google Gemini LLM instance."""
    return ChatGoogleGenerativeAI(
        model=model or settings.gemini_model,
        temperature=temperature,
        google_api_key=settings.gemini_api_key,
    )


def parse_gemini_error(e: Exception) -> str:
    """Parse a Gemini API exception and return a user-friendly error message."""
    error_str = str(e)
    
    # Log the complete exception in backend logs
    logger.exception("Gemini API Error details:")
    
    if not settings.gemini_api_key or settings.gemini_api_key == "YOUR_API_KEY":
        return "Google Gemini API key is missing. Please configure GEMINI_API_KEY in your environment variables."
        
    # Check for invalid key
    if "API_KEY_INVALID" in error_str or "API key not valid" in error_str or "invalid api key" in error_str.lower():
        return "Invalid Gemini API key. Please check your GEMINI_API_KEY value and ensure it is correct."
        
    # Check for wrong model name
    if "404" in error_str or "model not found" in error_str.lower() or "not found" in error_str.lower() or "requested entity was not found" in error_str.lower():
        return f"Wrong Gemini model name ({settings.gemini_model}) or model not found/accessible. Please verify GEMINI_MODEL."

    # Check for missing permissions
    if "403" in error_str or "PermissionDenied" in error_str or "permission denied" in error_str.lower() or "forbidden" in error_str.lower():
        return "Missing permissions or access denied to Gemini API. Please check your Google AI project permissions."

    # Check for quota exceeded
    if "429" in error_str or "ResourceExhausted" in error_str or "quota exceeded" in error_str.lower():
        return "Gemini API quota exceeded or rate limit hit. Please check your plan, billing details, or retry later."
        
    # Check for network/connection issues
    network_indicators = ["connection", "timeout", "dns", "resolve", "host", "network", "socket", "http", "unreachable"]
    if any(ind in error_str.lower() for ind in network_indicators):
        return "Network connection issue. Unable to connect to the Gemini API servers. Please check the backend internet connection."
        
    # Return a user-friendly message containing the actual backend error details
    return f"Gemini API request failed: {error_str}"


async def validate_gemini_connectivity() -> tuple[bool, str]:
    """Validate Gemini API connectivity by making a simple test request."""
    if not settings.gemini_api_key or settings.gemini_api_key == "YOUR_API_KEY":
        return False, "Google Gemini API key is missing or configured with a default/invalid placeholder."
    
    try:
        llm = get_llm(temperature=0.0)
        logger.info("Sending diagnostic test request to Gemini API...")
        # Since we use langchain_google_genai, we can call ainvoke with a small message
        response = await llm.ainvoke("Respond with the word 'OK' if you can read this.")
        response_text = response.content if hasattr(response, 'content') else str(response)
        logger.info(f"Gemini API connectivity test succeeded! Response: {response_text.strip()}")
        return True, "Connectivity test passed successfully."
    except Exception as e:
        logger.error(f"Gemini API connectivity test failed: {e}")
        return False, str(e)


async def search_web_async(query: str) -> str:
    """Search the web for real-time information."""
    try:
        from duckduckgo_search import DDGS
        with DDGS() as ddgs:
            results = ddgs.text(query, max_results=3)
            if results:
                formatted = []
                for r in results:
                    title = r.get("title", "No Title")
                    body = r.get("body", "No Description")
                    href = r.get("href", "#")
                    formatted.append(f"Title: {title}\nSnippet: {body}\nLink: {href}")
                return "\n\n---\n\n".join(formatted)
    except Exception as e:
        logger.error(f"Web search failed: {e}")
    return ""


async def generate_chat_response(
    message: str,
    conversation_history: list[dict],
    subject: Optional[str] = None,
) -> tuple[str, list[dict]]:
    """Generate a RAG-powered chat response with source citations and hybrid web search."""

    # Search for relevant documents
    relevant_docs = search_documents(message, n_results=5, subject=subject)

    # Build context from relevant documents
    context_parts = []
    sources = []
    for doc in relevant_docs:
        context_parts.append(doc["content"])
        sources.append({
            "document_name": doc["metadata"].get("filename", "Unknown"),
            "page_number": doc["metadata"].get("chunk_index"),
            "chunk_text": doc["content"][:200],
        })

    local_context = "\n\n---\n\n".join(context_parts) if context_parts else ""

    # Web search decision logic
    needs_web_search = False
    lower_message = message.lower()
    current_affairs_keywords = [
        "latest", "recent", "current", "news", "weather", "today", "now", 
        "who is", "who was", "discover", "invention", "president", "election",
        "stock", "price", "software release", "gpt", "gemini 2.5", "claude"
    ]
    if any(keyword in lower_message for keyword in current_affairs_keywords) or not local_context:
        needs_web_search = True

    web_context = ""
    if needs_web_search:
        logger.info(f"Triggering web search for query: {message}")
        web_context = await search_web_async(message)
        if web_context:
            sources.append({
                "document_name": "Web Search (Live)",
                "page_number": 0,
                "chunk_text": "Live results from DuckDuckGo",
            })

    # Combine contexts
    combined_context = ""
    if local_context:
        combined_context += f"LOCAL NOTES CONTEXT:\n{local_context}\n\n"
    if web_context:
        combined_context += f"WEB SEARCH CONTEXT (Live Info):\n{web_context}\n\n"
    
    if not combined_context:
        combined_context = "No relevant context found. Answer using your general knowledge."

    # Build the prompt
    system_prompt = """You are Academic Guide AI, an intelligent learning assistant for students.
You help students understand their study materials by providing clear, detailed explanations.

CONTEXT INFORMATION:
{context}

INSTRUCTIONS:
- Use the provided context to answer questions if it is relevant.
- If the context contains relevant information from local notes or web search, cite it.
- If the context does not contain the answer or is not relevant, use your general knowledge to answer the user's question fully and accurately. You have full permission to answer any general or specific questions they ask.
- Recognize current events and recent news if they are present in the Web Search context.
- Explain concepts clearly with examples when appropriate.
- Use markdown formatting (bold, lists, headings) for readability.
- Be encouraging and supportive in your responses.
- When the user asks for the answer to a previously asked question, use the conversation context. Do not assume missing information if it was provided earlier in the chat.
- If the user explicitly asks for only the answer, return only the correct option and a very brief explanation."""

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        *[
            (msg["role"], msg["content"])
            for msg in conversation_history[-10:]  # Last 10 messages for context
        ],
        ("human", "{question}"),
    ])

    try:
        llm = get_llm()
        chain = prompt | llm | StrOutputParser()
        response = await chain.ainvoke({
            "context": combined_context,
            "question": message,
        })
        return response, sources
    except Exception as e:
        error_message = parse_gemini_error(e)
        return (
            f"I apologize, but I'm unable to process your request at the moment.\n\n"
            f"**Error Details:** {error_message}",
            [],
        )


async def generate_study_plan(
    subjects: list[str],
    exam_date: str,
    hours_per_day: float,
) -> list[dict]:
    """Generate an AI-powered study plan."""
    prompt = ChatPromptTemplate.from_template(
        """Generate a detailed study plan for the following:

Subjects: {subjects}
Exam Date: {exam_date}
Available Hours Per Day: {hours_per_day}

Create a structured JSON array of study tasks. Each task should have:
- title: descriptive task title
- subject: one of the subjects listed
- due_date: YYYY-MM-DD format
- priority: "high", "medium", or "low"
- estimated_hours: float
- description: brief description

Return ONLY a valid JSON array, no other text."""
    )

    try:
        llm = get_llm(temperature=0.5)
        chain = prompt | llm | StrOutputParser()
        response = await chain.ainvoke({
            "subjects": ", ".join(subjects),
            "exam_date": exam_date,
            "hours_per_day": hours_per_day,
        })

        import json
        # Try to parse the response as JSON
        clean = response.strip()
        if clean.startswith("```"):
            clean = clean.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(clean)
    except Exception as e:
        logger.error(f"Study plan generation failed: {e}")
        return []


async def generate_quiz_questions(
    subject: str,
    num_questions: int,
    difficulty: str,
    context_docs: list[str],
) -> list[dict]:
    """Generate quiz questions from uploaded study materials."""
    context = "\n\n".join(context_docs[:5]) if context_docs else "General knowledge"

    prompt = ChatPromptTemplate.from_template(
        """Based on the following study material, generate {num_questions} multiple-choice quiz questions.

STUDY MATERIAL:
{context}

Subject: {subject}
Difficulty: {difficulty}

Generate a JSON array where each question has:
- question: the question text
- options: array of 4 options
- correct_answer: index (0-3) of the correct option
- explanation: brief explanation of why the answer is correct

Return ONLY a valid JSON array, no other text."""
    )

    try:
        llm = get_llm(temperature=0.6)
        chain = prompt | llm | StrOutputParser()
        response = await chain.ainvoke({
            "context": context,
            "subject": subject,
            "difficulty": difficulty,
            "num_questions": num_questions,
        })

        import json
        clean = response.strip()
        if clean.startswith("```"):
            clean = clean.split("\n", 1)[1].rsplit("```", 1)[0]
        return json.loads(clean)
    except Exception as e:
        logger.error(f"Quiz generation failed: {e}")
        return []
