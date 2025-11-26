import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel('gemini-2.0-flash')

def generate_outline(topic: str, doc_type: str) -> list:
    item_type = "slide titles" if doc_type == 'pptx' else "section headers"
    prompt = f"Generate 5 {item_type} for a professional {doc_type} document about: {topic}. Return only the titles as a Python list."
    
    try:
        response = model.generate_content(prompt)
        text = response.text.replace("*", "").replace("-", "")
        lines = [line.strip() for line in text.split('\n') if line.strip()]
        return lines[:5]
    except Exception as e:
        print(f"AI Error: {e}")
        return ["Introduction", "Market Overview", "Key Challenges", "Solutions", "Conclusion"]

def generate_section_content(heading: str, topic: str, doc_type: str) -> str:
    context = "presentation slide" if doc_type == 'pptx' else "document section"
    length_constraint = "Keep it concise (approx 80 words) and in bullet points." if doc_type == 'pptx' else "Write about 200 words."
    
    prompt = f"Write the content for a {context} titled '{heading}' for a project about '{topic}'. {length_constraint} be professional."
    
    response = model.generate_content(prompt)
    return response.text

def refine_section_content(current_content: str, heading: str, instruction: str) -> str:
    prompt = f"""
    You are an expert editor.
    Context: A section titled '{heading}'.
    Current Text: "{current_content}"
    
    User Instruction: "{instruction}"
    
    Please rewrite the Current Text to follow the User Instruction. Return only the new text.
    """
    
    response = model.generate_content(prompt)
    return response.text