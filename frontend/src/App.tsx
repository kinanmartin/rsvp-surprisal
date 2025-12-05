import { useState, useEffect, useRef } from 'react'
import './App.css'

interface WordData {
  word: string;
  surprisal: number;
}

function App() {
  const [inputText, setInputText] = useState('')
  const [words, setWords] = useState<WordData[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  
  // Settings
  const [wpm, setWpm] = useState(300)
  const [surprisalFactor, setSurprisalFactor] = useState(1.0)
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')

  const timerRef = useRef<number | null>(null)

  // Initialize theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText }),
      });
      const data = await response.json();
      if (data.words) {
        setWords(data.words);
        setCurrentIndex(0);
        setIsPlaying(false);
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Failed to analyze text. Ensure backend is running.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const togglePlay = () => {
    if (words.length === 0) return;
    
    // If we reached the end, restart
    if (currentIndex >= words.length) {
      setCurrentIndex(0);
    }
    
    setIsPlaying(!isPlaying);
  };

  const reset = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  useEffect(() => {
    if (isPlaying && currentIndex < words.length) {
      const currentWord = words[currentIndex];
      const baseDelay = 60000 / wpm;
      
      const extraDelay = currentWord.surprisal * (surprisalFactor * 20); 
      const duration = baseDelay + extraDelay;

      timerRef.current = setTimeout(() => {
        // If this was the last word, we stop playing but keep index at last word (or increment to indicate finish)
        // User requested: "Stop at the last word".
        // If we simply increment, the index goes out of bounds.
        // Let's increment. In the render, we will clamp the index.
        // But we need to stop playing if we are done.
        
        setCurrentIndex(prev => {
          const next = prev + 1;
          if (next >= words.length) {
            setIsPlaying(false);
          }
          return next;
        });
        
      }, duration);

      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }
  }, [isPlaying, currentIndex, words, wpm, surprisalFactor]);

  // Display logic: If finished (index >= length), show the last word.
  // Otherwise show current word.
  // If empty, show placeholder.
  let currentWordDisplay = "Ready";
  if (words.length > 0) {
    if (currentIndex >= words.length) {
      currentWordDisplay = words[words.length - 1].word;
    } else {
      currentWordDisplay = words[currentIndex].word;
    }
  }

  const progress = words.length > 0 ? (Math.min(currentIndex, words.length) / words.length) * 100 : 0;

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="logo">RSVP Surprisal</div>
        <button onClick={toggleTheme} className="theme-toggle" aria-label="Toggle theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </nav>

      <main className="main-content">
        {words.length === 0 ? (
          <div className="card input-card">
            <h2>Start Reading</h2>
            <textarea 
              value={inputText} 
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your text here..."
              rows={8}
            />
            <div className="action-row">
              <button 
                onClick={handleAnalyze} 
                disabled={isAnalyzing || !inputText.trim()}
                className="primary-btn"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze & Read'}
              </button>
            </div>
          </div>
        ) : (
          <div className="reader-wrapper">
            <div className="word-display-container">
               <div className="word-display">
                {currentWordDisplay}
               </div>
            </div>
            
            <div className="controls-card">
              <div className="progress-bar-container">
                 <div className="progress-bar" style={{width: `${progress}%`}}></div>
              </div>
              
              <div className="control-buttons">
                <button onClick={togglePlay} className="icon-btn large">
                  {isPlaying ? '⏸' : (currentIndex >= words.length ? '↺' : '▶')}
                </button>
                <button onClick={reset} className="icon-btn" title="Reset">⏹</button>
                <button onClick={() => setWords([])} className="icon-btn" title="New Text">📝</button>
              </div>

              <div className="settings-grid">
                <div className="setting-item">
                  <label>Speed: <span className="val">{wpm} wpm</span></label>
                  <input 
                    type="range" 
                    min="100" 
                    max="1000" 
                    step="25" 
                    value={wpm} 
                    onChange={(e) => setWpm(Number(e.target.value))} 
                  />
                </div>
                <div className="setting-item">
                  <label>Surprisal Effect: <span className="val">{surprisalFactor.toFixed(1)}x</span></label>
                  <input 
                    type="range" 
                    min="0" 
                    max="5" 
                    step="0.1" 
                    value={surprisalFactor} 
                    onChange={(e) => setSurprisalFactor(Number(e.target.value))} 
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
