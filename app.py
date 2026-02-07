from fastapi import FastAPI, UploadFile, File
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from analyzer import analyze_logs

app = FastAPI(title="AI Log Analyzer")

app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/", response_class=HTMLResponse)
async def home():
    with open("static/index.html", "r") as f:
        return f.read()

@app.post("/analyze-log/")
async def analyze_log(file: UploadFile = File(...)):
    if not file.filename.endswith(".log"):
        return {"error": "Please upload a .log file"}

    content = await file.read()
    log_text = content.decode("utf-8")

    result = analyze_logs(log_text)

    return {
        "filename": file.filename,
        "analysis": result
    }
