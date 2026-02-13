import React, { useEffect, useState } from "react";
import Confetti from "react-confetti";
import "./CardWithHeart.css";

function CardWithHeart() {
  const [messageVisible, setMessageVisible] = useState(false);
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser 😔");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[event.results.length - 1][0].transcript
        .trim()
        .toLowerCase();
      console.log("Heard:", transcript);
      setHeard(transcript);

      if (transcript.includes("hello")) {
        setMessageVisible(true);
        speakLoveMessage("I love you Bevda 💖");
      }
    };

    recognition.onerror = (err) => console.error("Recognition error:", err);

    recognition.onend = () => {
      if (listening) {
        setTimeout(() => recognition.start(), 500); // auto-restart
      }
    };

    if (listening) recognition.start();

    return () => recognition.stop();
  }, [listening]);

  const speakLoveMessage = (text) => {
    if ("speechSynthesis" in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-US";
      utter.pitch = 1.2;
      utter.rate = 1;
      utter.volume = 1;
      window.speechSynthesis.cancel(); // stop any previous speech
      window.speechSynthesis.speak(utter);
    }
  };

  const startListening = () => setListening(true);
  const stopListening = () => setListening(false);

  return (
    <div className="container">
      {messageVisible && <Confetti />}
      <h1 className="title">🎤 Say "Hello "</h1>

      <div className="voice-controls">
        {!listening ? (
          <button className="voice-btn" onClick={startListening}>
            🎙️ Start Voice
          </button>
        ) : (
          <button className="voice-btn stop" onClick={stopListening}>
            🛑 Stop Voice
          </button>
        )}
      </div>

      <p className="heard-text">Heard: {heard}</p>

      {messageVisible && (
        <div className="celebration">
          <h2>I Love You Bevda 💖</h2>
          <div className="fireworks"></div>
        </div>
      )}
    </div>
  );
}

export default CardWithHeart;
