import { useState } from "react";

export default function Welcome({ onContinue }) {
  const [muted, setMuted] = useState(true);

  return (
    <section className="screen logo-screen active">
      <div className="logo-art">
        <video
          className="intro-video"
          playsInline
          autoPlay
          muted={muted}
          onEnded={onContinue}
        >
          <source src="/intro.mp4" type="video/mp4" />
        </video>
      </div>

      <button
        className="sound-toggle"
        onClick={() => setMuted(!muted)}
      >
        {muted ? "Sound Off" : "Sound On"}
      </button>

      <button
        className="skip-button"
        onClick={onContinue}
      >
        Skip intro →
      </button>
    </section>
  );
}