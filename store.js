window.DSStore = (() => {
  const STORAGE_KEY = "dear_stranger_v1";

  const defaults = {
    letters: [
      {
        id: "l-1",
        title: "Dear Stranger,",
        body: "Sometimes I feel like I am not enough. I try my best, but I always feel that I could have done better. I don't know who will read this, but I needed to say it out loud to someone.",
        status: "approved",
        submittedAt: "Submitted 14 November · 10:20",
        replies: [
          {
            meta: "A RESPONSE · 12 NOV",
            text: "Please remember that you are doing better than you think. You don't have to be perfect to be worthy. Be proud of yourself for trying."
          },
          {
            meta: "A RESPONSE · 13 NOV",
            text: "I felt this too, for a long time. It does get quieter. Thank you for being brave enough to write it down."
          }
        ]
      },
      {
        id: "l-2",
        title: "Dear Stranger,",
        body: "I moved to a new city three months ago and I haven't said more than ten words out loud in a week...",
        status: "pending",
        submittedAt: "Submitted 14 November · 10:20",
        replies: []
      }
    ],
    settings: {
      penName: "",
      privateDefault: true,
      replyNotify: true
    }
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(defaults));
  }

  function read() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!parsed || !Array.isArray(parsed.letters)) {
        return cloneDefaults();
      }
      return {
        letters: parsed.letters,
        settings: Object.assign({}, defaults.settings, parsed.settings || {})
      };
    } catch {
      return cloneDefaults();
    }
  }

  function write(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function getLetters() {
    return read().letters;
  }

  function getLetterById(id) {
    const letters = read().letters;
    return letters.find((item) => item.id === id) || letters[0] || null;
  }

  function addLetter(body) {
    const data = read();
    const newLetter = {
      id: "l-" + Date.now(),
      title: "Dear Stranger,",
      body: body.trim(),
      status: "pending",
      submittedAt: "Submitted just now",
      replies: []
    };
    data.letters.unshift(newLetter);
    write(data);
    return newLetter;
  }

  function setStatus(id, status, reason = "") {
    const data = read();
    const target = data.letters.find((item) => item.id === id);
    if (target) {
      target.status = status;
      target.moderationReason = reason;
      write(data);
    }
  }

  function removeLetter(id) {
    const data = read();
    data.letters = data.letters.filter((item) => item.id !== id);
    write(data);
  }

  function addReply(id, text) {
    const data = read();
    const target = data.letters.find((item) => item.id === id);
    if (target) {
      target.replies.push({
        meta: "A RESPONSE · JUST NOW",
        text: text.trim()
      });
      write(data);
    }
  }

  function getSettings() {
    return read().settings;
  }

  function updateSettings(partial) {
    const data = read();
    data.settings = Object.assign({}, data.settings, partial);
    write(data);
    return data.settings;
  }

  return {
    getLetters,
    getLetterById,
    addLetter,
    setStatus,
    removeLetter,
    addReply,
    getSettings,
    updateSettings
  };
})();
