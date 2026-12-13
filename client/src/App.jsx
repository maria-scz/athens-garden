import { useState, useEffect } from 'react';
import Plant from './Plant.jsx';

const GRADES = ['again', 'hard', 'good', 'easy'];

// In development this is empty, so fetch('/cards/due') goes through the Vite proxy.
// In production Vercel injects the Render URL at build time.
const API = import.meta.env.VITE_API_URL ?? '';

export default function App() {
  const [cards, setCards] = useState([]);
  const [position, setPosition] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [progress, setProgress] = useState({ streak: 0, total: 0 });

  function loadProgress() {
    fetch(`${API}/streak`)
      .then((res) => res.json())
      .then((data) => setProgress(data));
  }

  useEffect(() => {
    fetch(`${API}/cards/due`)
      .then((res) => res.json())
      .then((data) => setCards(data));

    loadProgress();
  }, []);

  const card = position < cards.length ? cards[position] : null;

  async function reviewCard(grade) {
    await fetch(`${API}/cards/${card.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grade }),
    });

    setPosition(position + 1);
    setShowAnswer(false);
    loadProgress();
  }

  return (
    <div>
      <Plant total={progress.total} />
      <p>
        {progress.streak} day streak · {progress.total} reviews
      </p>

      {cards.length === 0 && <p>Nothing to review right now.</p>}
      {cards.length > 0 && !card && <p>Done for today.</p>}

      {card && (
        <>
          <h1>{card.front}</h1>

          {showAnswer ? (
            <p>{card.back}</p>
          ) : (
            <button onClick={() => setShowAnswer(true)}>Show answer</button>
          )}

          {showAnswer && (
            <div>
              {GRADES.map((grade) => (
                <button key={grade} onClick={() => reviewCard(grade)}>
                  {grade}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}