from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import requests
from bs4 import BeautifulSoup

app = FastAPI()

# Allow Frontend to talk to Backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For production, change this to your Vercel URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CodeRequest(BaseModel):
    language: str
    code: str

# 1. Code Execution Endpoint (Sandboxed via Piston API)
@app.post("/execute")
def execute_code(request: CodeRequest):
    # Mapping languages to Piston versions
    lang_map = {"python": "python", "javascript": "javascript", "cpp": "c++"}
    lang = lang_map.get(request.language.lower(), "python")
    
    payload = {
        "language": lang,
        "version": "*",
        "files": [{"content": request.code}]
    }
    
    # Send to public execution engine
    response = requests.post("https://emkc.org/api/v2/piston/execute", json=payload)
    return response.json()

# 2. Web Scraping Endpoint (Knowledge Module)
@app.get("/scrape")
def scrape_help(error_message: str):
    # Search MDN or GeeksForGeeks
    query = error_message.replace(" ", "+")
    url = f"https://www.google.com/search?q=site:stackoverflow.com+{query}"
    
    headers = {'User-Agent': 'Mozilla/5.0'}
    try:
        res = requests.get(url, headers=headers)
        soup = BeautifulSoup(res.text, 'html.parser')
        
        # Simple extraction of search result titles
        results = []
        for g in soup.find_all('h3'):
            results.append(g.text)
            if len(results) >= 3: break
            
        return {"suggested_fixes": results}
    except Exception as e:
        return {"error": str(e)}

# Run with: uvicorn main:app --reload --host 0.0.0.0