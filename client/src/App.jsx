
import { useState } from "react";
import Welcome from "./Welcome.jsx";
import Choose from "./Choose.jsx";
import Auth from "./Auth.jsx";
import Desk from "./Desk.jsx";
import Diary from "./Diary.jsx";
import Published from "./Published.jsx";
import Moderator from "./Moderator.jsx";
import Gazette from "./Gazette.jsx";
import Inbox from "./Inbox.jsx";
import Settings from "./Settings.jsx";

export default function App() {
  const [screen, setScreen] = useState("welcome");
  const [selectedLetterId, setSelectedLetterId] = useState(null);

  function navigate(nextScreen, letterId = null) {
    setSelectedLetterId(letterId);
    setScreen(nextScreen);
  }

  return (
    <>
      {screen === "welcome" && (
        <Welcome onContinue={() => navigate("choose")} />
      )}

      {screen === "choose" && <Choose onGo={navigate} />}

      {screen === "auth" && <Auth onGo={navigate} />}

      {screen === "desk" && <Desk onGo={navigate} />}

      {screen === "write" && (
        <Desk onGo={navigate} startInWriting={true} />
      )}

      {screen === "diary" && <Diary onGo={navigate} />}

      {screen === "published" && <Published onGo={navigate} />}

      {screen === "moderator" && <Moderator onGo={navigate} />}

      {screen === "gazette" && <Gazette onGo={navigate} />}

      {screen === "inbox" && (
        <Inbox
          onGo={navigate}
          initialLetterId={selectedLetterId}
        />
      )}

      {screen === "settings" && <Settings onGo={navigate} />}
    </>
  );
}
