// to set up React in the browser
import { createRoot } from "react-dom/client";

// to bring in our main App component
import App from "./App.jsx";

// to load the website styles
import "../style.css";

// to display the App inside the root element
createRoot(document.getElementById("root")).render(<App />);