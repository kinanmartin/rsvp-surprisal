# RSVP Surprisal Reader

A web-based speed reading application that uses **Rapid Serial Visual Presentation (RSVP)**. 

Unlike traditional RSVP tools, this reader uses a **Language Model (DistilGPT-2)** to calculate the "surprisal" (information density) of each word. Words that are unexpected (high surprisal) are displayed for longer, while predictable words are shown briefly. This mimics natural reading patterns and aims to improve comprehension at high speeds.

## Project Structure

- **`frontend/`**: A React + TypeScript application (Vite).
- **`backend/`**: A Python FastAPI server that handles the NLP processing.

## Getting Started

### 1. Backend Setup

The backend requires Python 3.8+.

```bash
cd backend

# Create a virtual environment (optional but recommended)
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload
```

The backend will start at `http://127.0.0.1:8000`.

### 2. Frontend Setup

The frontend requires Node.js.

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start at `http://localhost:5173`.

## How to Use

1.  Open the frontend in your browser (`http://localhost:5173`).
2.  Paste text into the input box.
3.  Click **"Load & Analyze"**. The text will be sent to the local backend to calculate surprisal scores (this may take a few seconds on the first run as the model downloads).
4.  Once analyzed, the reader view appears.
5.  **Controls:**
    *   **Play/Pause**: Start reading.
    *   **Speed (WPM)**: Set your base reading speed.
    *   **Surprisal Influence**: Adjust how much the "unpredictability" of a word affects its display time. 
        *   `0`: Constant speed (traditional RSVP).
        *   `Higher values`: More dynamic timing (slows down for complex words).

## Technical Details

- **Model**: Uses `distilgpt2` from Hugging Face Transformers.
- **Metric**: Calculates the negative log-likelihood (surprisal) of each token given its context.
- **Algorithm**: `DisplayTime = (60s / WPM) + (SurprisalScore * InfluenceFactor * Constant)`.