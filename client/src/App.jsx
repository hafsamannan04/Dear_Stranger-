import { useState } from "react";
// Importing react components
import Typewriter from "./Typewriter.jsx";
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
import Guidelines from "./Guidelines.jsx";
import HowItWorks from "./HowItWorks.jsx";

// To keep track of the page the user is on
export default function App() {
  const [screen, setScreen] = useState(() => {
    const hash = window.location.hash;

    //To open a page based on the URL
    if (hash === "#home") return "choose";
    if (hash === "#writerAuthScreen") return "auth";
    if (hash === "#guidelines") return "guidelines";
    if (hash === "#how-it-works") return "howItWorks";

    return "welcome";
  });
  // to keep track of the letter selected by the user
  const [selectedLetterId, setSelectedLetterId] = useState(null);

  // Function to move between pages
  function navigate(nextScreen, letterId = null) {
    setSelectedLetterId(letterId);
    setScreen(nextScreen);
  }

  return (
    <>
      {/* Intro video section */}     
       {screen === "welcome" && (
        <Welcome
          onContinue={() => navigate("typewriter")}
        />
      )}

      {/* Typewriter intro section */}
      {screen === "typewriter" && (
        <Typewriter
          onContinue={() => navigate("choose")}
        />
      )}

      {/*choose writer / reader section */}
      {screen === "choose" && (
        <Choose onGo={navigate} />
      )}

      {/* Other landing pages */}
      {screen === "auth" && <Auth onGo={navigate} />}

      {screen === "desk" && <Desk onGo={navigate} />}

      {screen === "write" && (
        <Desk onGo={navigate} startInWriting={true} />
      )}

      {screen === "diary" && <Diary onGo={navigate} />}

      {screen === "published" && (
        <Published onGo={navigate} />
      )}

      {screen === "moderator" && (
        <Moderator onGo={navigate} />
      )}

      {screen === "gazette" && (
        <Gazette onGo={navigate} />
      )}

      {screen === "inbox" && (
        <Inbox
          onGo={navigate}
          initialLetterId={selectedLetterId}
        />
      )}

      {screen === "settings" && (
        <Settings onGo={navigate} />
      )}

      {screen === "guidelines" && (
        <Guidelines onGo={navigate} />
      )}

      {screen === "howItWorks" && (
        <HowItWorks onGo={navigate} />
      )}
    </>
  );
}