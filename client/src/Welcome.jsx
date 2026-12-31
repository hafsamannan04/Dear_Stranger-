import { useState } from "react";
// to keep track of whether the intro video is muted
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

      {/* Button to turn the video sound on or off */}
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