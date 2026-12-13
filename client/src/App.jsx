import { useState, useEffect } from 'react';

const GRADES = ['again', 'hard', 'good', 'easy'];

export default function App() {
  const [cards, setCards] = useState([]);
  const [position, setPosition] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    fetch('/cards/due')
      .then((res) => res.json())
      .then((data) => setCards(data));
  }, []);

  if (cards.length === 0) {
    return <p>Nothing to review right now.</p>;
  }

  if (position >= cards.length) {
    return <p>Done for today.</p>;
  }

  const card = cards[position];

  async function reviewCard(grade) {
    await fetch(`/cards/${card.id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ grade }),
    });

    setPosition(position + 1);
    setShowAnswer(false);
  }

  return (
    <div>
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
    </div>
  );
}