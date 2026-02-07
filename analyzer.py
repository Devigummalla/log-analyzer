import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.prompts import PromptTemplate
from langchain_text_splitters import RecursiveCharacterTextSplitter

load_dotenv()

# Initialize Groq LLM
llm = ChatGroq(
    groq_api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.1-8b-instant",
    temperature=0.2
)

# Prompt
prompt = PromptTemplate(
    input_variables=["logs"],
    template="""
You are a senior DevOps engineer.

Analyze the following system log chunk and provide:
- Key errors or warnings
- Root cause (if visible)
- Important observations

Log chunk:
{logs}
"""
)

chain = prompt | llm

# Recursive text splitter
text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1500,
    chunk_overlap=300,
    separators=["\nERROR", "\nWARN", "\nINFO", "\n", " "]
)

def analyze_logs(log_text: str) -> str:
    # Split logs into chunks
    chunks = text_splitter.split_text(log_text)

    partial_results = []

    for i, chunk in enumerate(chunks):
        response = chain.invoke({"logs": chunk})
        partial_results.append(f"--- Analysis Chunk {i+1} ---\n{response.content}")

    # Combine all chunk analyses into final summary
    final_prompt = f"""
You are a senior DevOps engineer.

Given the following analyses from multiple log chunks,
produce a FINAL consolidated report with:

1. Overall summary
2. Root cause
3. Suggested fixes
4. Preventive measures

Chunk analyses:
{chr(10).join(partial_results)}
"""

    final_response = llm.invoke(final_prompt)

    return final_response.content
