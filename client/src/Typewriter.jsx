
import { useEffect, useRef, useState } from "react";

const LETTER_LINES = [
  "Dear Stranger,",
  "Somewhere in this world, someone is waiting to be heard.",
  "Welcome to a little corner of the world where words find their way to kind hearts."
];

export default function Typewriter({ onContinue }) {
  const [lines, setLines] = useState(["", "", ""]);
  const [finished, setFinished] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    let lineIndex = 0;
    let charIndex = 0;
    let timer;
    let cancelled = false;

    const audio = audioRef.current;

    if (audio) {
      audio.volume = 0.35;
      audio.play().catch(() => {});
    }

    function typeNext() {
      if (cancelled) return;

      if (lineIndex >= LETTER_LINES.length) {
        setFinished(true);
        audio?.pause();
        return;
      }

      const currentLine = LETTER_LINES[lineIndex];

      if (charIndex < currentLine.length) {
        const nextText = currentLine.slice(0, charIndex + 1);

        setLines((previous) => {
          const updated = [...previous];
          updated[lineIndex] = nextText;
          return updated;
        });

        charIndex++;
        timer = setTimeout(typeNext, 55);
      } else {
        lineIndex++;
        charIndex = 0;
        timer = setTimeout(typeNext, 650);
      }
    }

    timer = setTimeout(typeNext, 800);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      audio?.pause();
    };
  }, []);

  function skipTyping() {
    setLines([...LETTER_LINES]);
    setFinished(true);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }

  return (
    <section className="screen typewriter-screen active">

      {!finished && (
        <button
          className="skip-typewriter-button"
          onClick={skipTyping}
          type="button"
        >
          Skip typing →
        </button>
      )}

      <audio ref={audioRef} preload="auto" loop>
        <source src="/typewriting.wav" type="audio/wav" />
      </audio>

      <span className="flower flower-left">✦</span>
      <span className="flower flower-right">✦</span>
      <span className="flower flower-small-left">·</span>
      <span className="flower flower-small-right">·</span>

      <div className="typewriter-stage">

        <div className="paper-sheet">
          <div className="paper-copy">

            {lines.map((line, index) => (
              <p key={index}>{line}</p>
            ))}

            <div className="paper-cta">
              {finished && (
                <button
                  className="primary-button step-button"
                  onClick={onContinue}
                  type="button"
                >
                  Step inside →
                </button>
              )}
            </div>

          </div>
        </div>

        <div className="typewriter" aria-hidden="true">

          <div className="roller">
            <span className="roller-end left"></span>
            <span className="roller-end right"></span>
          </div>

          <div className="machine-label">
            DEAR STRANGER · NO. 01
          </div>

          <div className="keyboard">

            <div className="key-row">
              {"QWERTYUIOP".split("").map((key) => (
                <span key={key}>{key}</span>
              ))}
            </div>

            <div className="key-row">
              {"ASDFGHJKL".split("").map((key) => (
                <span key={key}>{key}</span>
              ))}
            </div>

            <div className="key-row last-row">
              {"ZXCVBNM".split("").map((key) => (
                <span key={key}>{key}</span>
              ))}
            </div>

            <div className="space-bar"></div>
          </div>

          <div className="machine-foot"></div>

        </div>
      </div>
    </section>
  );
}
