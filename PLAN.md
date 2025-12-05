# Project Plan: Surprisal-Enhanced RSVP Speed Reader

## 1. Project Overview
The goal is to build a web application for Rapid Serial Visual Presentation (RSVP) speed reading. Unlike traditional RSVP tools that display words at a constant fixed rate, this application will adjust the display duration of each word based on its "surprisal" (information density/improbability). High-surprisal words (unexpected) will be displayed longer, while low-surprisal words (predictable) will be displayed for a shorter time, optimizing comprehension and speed.

## 2. Architecture
Given the requirement for Natural Language Processing (NLP) to calculate surprisal, a Client-Server architecture is recommended.

*   **Frontend (User Interface):**
    *   **Framework:** React (using Vite for fast setup).
    *   **Styling:** CSS Modules or Tailwind CSS for a clean, distraction-free reading environment.
    *   **Responsibilities:** 
        *   Accept user text input.
        *   Settings controls (Base WPM, Surprisal Influence Factor).
        *   The RSVP display loop (handling variable timeouts per word).

*   **Backend (API & Compute):**
    *   **Framework:** FastAPI (Python).
    *   **Responsibilities:**
        *   Receive text from the frontend.
        *   Tokenize text and calculate surprisal values per word.
        *   Return structured data (Token + Surprisal Score) to the frontend.
    *   **NLP Engine:** Python `transformers` library (Hugging Face) or the specific `surprisal` library mentioned. We will likely use a lightweight model (e.g., `gpt2` or `distilgpt2`) to ensure low latency on a local machine without requiring a heavy GPU.

## 3. Core Features
1.  **Input Interface:** A text area for users to paste content.
2.  **Configuration:**
    *   **Target WPM:** Base speed.
    *   **Surprisal Weight:** A slider to control how much the surprisal score affects the slowdown. (0 = constant speed, 1 = maximum variance).
3.  **Analysis Pipeline:** 
    *   Text is sent to the backend.
    *   Backend calculates surprisal (negative log-probability).
    *   Backend returns list of `{ word: "example", score: 2.5 }`.
4.  **The Reader (RSVP View):**
    *   Center-screen display of the current word.
    *   Dynamic timer logic: `Delay = Base_Delay + (Surprisal_Score * Weight)`.
    *   Play/Pause/Reset controls.

## 4. Implementation Steps

### Phase 1: Environment & Setup
*   Initialize a git repository.
*   Set up a `backend/` directory with a Python virtual environment and install `fastapi`, `uvicorn`, `torch`, `transformers`/`surprisal`.
*   Set up a `frontend/` directory with a React template.

### Phase 2: Backend Development (The "Brain")
*   Create a FastAPI endpoint `/analyze`.
*   Implement the surprisal calculation logic using a small language model.
*   Ensure the output maps tokens back to whole words (handling sub-word tokenization issues common in NLP models).

### Phase 3: Frontend Development (The "Body")
*   Build the Input Form and Settings UI.
*   Implement the API client to send text and receive the analyzed data.
*   **Core Logic:** Build the RSVP engine. This is a recursive `setTimeout` loop (or `useEffect` based) that calculates the *next* delay based on the *current* word's pre-calculated duration.

### Phase 4: Integration & Tuning
*   Connect the UI to the API.
*   Tune the math for the delay calculation to ensure it feels natural.
*   Add visual polish (centering, font size, dark mode).

## 5. Future Considerations (Out of Scope for MVP)
*   File upload (PDF/EPUB support).
*   User accounts to save reading history.
*   Switching underlying models for different languages.
