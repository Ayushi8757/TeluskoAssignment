import React, { useEffect, useState } from "react";

type ColumnType = "wishlist" | "bought" | "used";

interface Card {
  id: number;
  title: string;
  column: ColumnType;
}

const API = "https://api.frontendeval.com/fake/food/";

function App() {
  const [cards, setCards] = useState<Card[]>([]);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("cards");
    if (saved) setCards(JSON.parse(saved));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("cards", JSON.stringify(cards));
  }, [cards]);

  // API search
  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    fetch(API + query)
      .then((res) => res.json())
      .then((data) => setSuggestions(data));
  }, [query]);

  // Add card
  const addCard = (title: string) => {
    const newCard: Card = {
      id: Date.now(),
      title,
      column: "wishlist",
    };

    setCards([...cards, newCard]);
    setQuery("");
    setSuggestions([]);
  };

  // Move card
  const moveCard = (id: number, direction: "forward" | "back") => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== id) return card;

        if (direction === "forward") {
          if (card.column === "wishlist") return { ...card, column: "bought" };
          if (card.column === "bought") return { ...card, column: "used" };
        }

        if (direction === "back") {
          if (card.column === "used") return { ...card, column: "bought" };
          if (card.column === "bought") return { ...card, column: "wishlist" };
        }

        return card;
      })
    );
  };

  // Edit card
  const editCard = (id: number, title: string) => {
    setCards(cards.map((c) => (c.id === id ? { ...c, title } : c)));
  };

  

  const renderColumn = (column: ColumnType, title: string) => {
    const columnCards = cards.filter((c) => c.column === column);

    return (
      <div style={{ width: "30%", border: "1px solid gray", padding: "10px" }}>
        <h3>
          {title} ({columnCards.length})
        </h3>

        {columnCards.map((card) => (
          <div
            key={card.id}
            style={{
              border: "1px solid black",
              margin: "5px",
              padding: "5px",
            }}
          >
            <input
              value={card.title}
              onChange={(e) => editCard(card.id, e.target.value)}
            />

            <div>
              <button onClick={() => moveCard(card.id, "back")}>Back</button>
              <button onClick={() => moveCard(card.id, "forward")}>For</button>
              
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Grocery Tracker</h1>

      <input
        placeholder="Search food..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {suggestions.map((item) => (
        <div
          key={item}
          style={{ cursor: "pointer" }}
          onClick={() => addCard(item)}
        >
          {item}
        </div>
      ))}

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "20px" }}>
        {renderColumn("wishlist", "Wishlist")}
        {renderColumn("bought", "Bought")}
        {renderColumn("used", "Used")}
      </div>
    </div>
  );
}

export default App;