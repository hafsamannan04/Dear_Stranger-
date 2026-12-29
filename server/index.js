import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import session from "express-session";
import MongoStore from "connect-mongo";
import { OAuth2Client } from "google-auth-library";

const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID ||
  "1078108050504-m5qrh4nrin7kgns0p88on9ulpf6t8jad.apps.googleusercontent.com";

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const app = express();
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(session({
  secret: process.env.SESSION_SECRET,
  store: MongoStore.create({
  mongoUrl: process.env.MONGODB_URI,
  dbName: "dear_stranger",
  collectionName: "sessions"
}),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
  }
}));

const responseSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  letterId: {
    type: String,
    required: true
  }
}, { timestamps: true });

const Response = mongoose.model("Response", responseSchema);
const writerSchema = new mongoose.Schema({
  penName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true
  },
  password: {
    type: String,
    required: false,
    default: null
  },
  googleId: {
    type: String,
    sparse: true,
    unique: true
  },
  role: {
  type: String,
  enum: ["writer", "moderator"],
  default: "writer"
},
privateDefault: {
  type: Boolean,
  default: true
},
replyNotify: {
  type: Boolean,
  default: true
},
isDeleted: {
  type: Boolean,
  default: false
},
deletedAt: {
  type: Date,
  default: null
}
}, { timestamps: true });

const Writer = mongoose.model("Writer", writerSchema);
const diarySchema = new mongoose.Schema({
  writerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Writer",
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  body: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: String,
    required: true
  }
}, { timestamps: true });

const Diary = mongoose.model("Diary", diarySchema);
const letterSchema = new mongoose.Schema({
  writerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Writer",
    required: true
  },
  title: {
    type: String,
    default: "Dear Stranger,"
  },
  body: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  moderationReason: {
    type: String,
    default: ""
  }
}, { timestamps: true });

const Letter = mongoose.model("Letter", letterSchema);

// A real database ping checks the connection, not just the HTTP server.
app.get("/api/health", async (req, res) => {
  await mongoose.connection.db.admin().ping();
  res.json({ status: "ok", database: "connected" });
});

app.get("/api/responses", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const letters = await Letter.find({
    writerId: req.session.writerId
  });

  const letterIds = letters.map(letter => letter._id.toString());

  const responses = await Response.find({
    letterId: { $in: letterIds }
  }).sort({ createdAt: -1 });

  res.json(responses);
});

app.post("/api/responses", async (req, res) => {
  const text = typeof req.body?.text === "string"
    ? req.body.text.trim() : "";

  const letterId = typeof req.body?.letterId === "string"
    ? req.body.letterId.trim() : "";

  if (!text || text.length > 500) {
    return res.status(400).json({
      error: "Response must be between 1 and 500 characters."
    });
  }

  if (!letterId) {
    return res.status(400).json({
      error: "Letter ID is required."
    });
  }

  const response = await Response.create({
    text,
    letterId
  });

  res.status(201).json(response);
});
// RESPONSE ROUTE ABOVE

app.post("/api/responses", async (req, res) => {

    // response code...
    const letter = await Letter.findById(letterId);

if (!letter || letter.status !== "approved") {
  return res.status(404).json({ error: "Published letter not found." });
}

    const response = await Response.create({
        text,
        letterId
    });

    res.status(201).json(response);
});

app.post("/api/writers/signup", async (req, res) => {
  const penName = typeof req.body?.penName === "string"
    ? req.body.penName.trim() : "";

  const email = typeof req.body?.email === "string"
    ? req.body.email.trim().toLowerCase() : "";

  const password = typeof req.body?.password === "string"
    ? req.body.password : "";

  if (!penName || !email || !password) {
    return res.status(400).json({
      error: "Pen name, email and password are required."
    });
  }

  const activeWriter = await Writer.findOne({ email, isDeleted: { $ne: true } });

  if (activeWriter) {
    return res.status(409).json({
      error: "An account with this email already exists."
    });
  }

  await Writer.updateMany(
    { email, isDeleted: true },
    { $set: { email: `deleted_${Date.now()}_${email}` } }
  );

  const hashedPassword = await bcrypt.hash(password, 10);

  const writer = await Writer.create({
    penName,
    email,
    password: hashedPassword,
    isDeleted: false,
    deletedAt: null
  });

  res.status(201).json({
    message: "Writer account created.",
    writer: {
      id: writer._id,
      penName: writer.penName,
      email: writer.email
    }
  });
});

app.post("/api/writers/login", async (req, res) => {
  const email = typeof req.body?.email === "string"
    ? req.body.email.trim().toLowerCase() : "";

  const password = typeof req.body?.password === "string"
    ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({
      error: "Email and password are required."
    });
  }

  const writer = await Writer.findOne({ email });

  if (!writer || writer.isDeleted || !writer.password || !(await bcrypt.compare(password, writer.password))) {
    return res.status(401).json({
      error: "Incorrect email or password."
    });
  }
  await new Promise((resolve, reject) => {
  req.session.regenerate(error => {
    if (error) reject(error);
    else resolve();
  });
});

req.session.writerId = writer._id.toString();
const rememberDevice = Boolean(req.body?.rememberDevice);
req.session.cookie.maxAge = rememberDevice
  ? 30 * 24 * 60 * 60 * 1000
  : 24 * 60 * 60 * 1000;

  res.json({
    message: "Login successful.",
    writer: {
      id: writer._id,
      penName: writer.penName,
      email: writer.email
    }
  });
});

app.post("/api/writers/google", async (req, res) => {
  try {
    const credential = typeof req.body?.credential === "string"
      ? req.body.credential : "";

    if (!credential) {
      return res.status(400).json({ error: "Missing Google credential." });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const googleId = payload.sub;
    const email = String(payload.email || "").trim().toLowerCase();
    const penName = String(payload.name || email.split("@")[0]).trim().slice(0, 50);

    let writer = await Writer.findOne({
      isDeleted: { $ne: true },
      $or: [{ googleId }, { email }]
    });

    if (!writer) {
      const deletedWriter = await Writer.findOne({
        isDeleted: true,
        $or: [{ googleId }, { email }]
      });

      if (deletedWriter) {
        await Writer.updateMany(
          { isDeleted: true, $or: [{ googleId }, { email }] },
          {
            $set: { email: `deleted_${Date.now()}_${email}` },
            $unset: { googleId: "" }
          }
        );
      }

      writer = await Writer.create({
        penName,
        email,
        googleId,
        password: null,
        isDeleted: false,
        deletedAt: null
      });
    } else if (!writer.googleId) {
      writer.googleId = googleId;
      await writer.save();
    }

    await new Promise((resolve, reject) => {
      req.session.regenerate(error => {
        if (error) reject(error);
        else resolve();
      });
    });

    req.session.writerId = writer._id.toString();

    res.json({
      message: "Google login successful.",
      writer: {
        id: writer._id,
        penName: writer.penName,
        email: writer.email
      }
    });
  } catch (error) {
    console.error("Google token verification failed:", error.message);
    res.status(401).json({ error: "Invalid Google token." });
  }
});

app.get("/api/writers/me", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({
      error: "Please log in first."
    });
  }

  const writer = await Writer.findById(
    req.session.writerId
  ).select("penName email");

  if (!writer) {
    return res.status(404).json({
      error: "Writer not found."
    });
  }

  res.json(writer);
});
app.post("/api/writers/logout", (req, res) => {
  req.session.destroy(error => {
    if (error) {
      return res.status(500).json({
        error: "Logout failed."
      });
    }

    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully." });
  });
});

app.delete("/api/writers/me", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const writer = await Writer.findByIdAndUpdate(
    req.session.writerId,
    { isDeleted: true, deletedAt: new Date() },
    { returnDocument: "after" }
  );

  if (!writer) {
    return res.status(404).json({ error: "Writer not found." });
  }

  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({ error: "Could not clear session." });
    }
    res.clearCookie("connect.sid");
    res.json({ message: "Account deactivated." });
  });
});

app.get("/api/diary", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const entries = await Diary.find({
    writerId: req.session.writerId
  }).sort({ createdAt: -1 });

  res.json(entries);
});

app.post("/api/diary", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const { title, body } = req.body || {};

  if (typeof title !== "string" || typeof body !== "string"
      || !title.trim() || !body.trim()) {
    return res.status(400).json({ error: "Title and body are required." });
  }

  const entry = await Diary.create({
    writerId: req.session.writerId,
    title: title.trim(),
    body: body.trim(),
    date: new Date().toISOString().slice(0, 10)
  });

  res.status(201).json(entry);
});
app.patch("/api/diary/:id", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const { title, body } = req.body || {};

  if (typeof title !== "string" || typeof body !== "string"
      || !title.trim() || !body.trim()) {
    return res.status(400).json({ error: "Title and body are required." });
  }

  const entry = await Diary.findOneAndUpdate(
    {
      _id: req.params.id,
      writerId: req.session.writerId
    },
    {
      title: title.trim(),
      body: body.trim()
    },
    { new: true }
  );

  if (!entry) {
    return res.status(404).json({ error: "Diary entry not found." });
  }

  res.json(entry);
});
app.post("/api/letters", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const body = req.body?.body;

  if (typeof body !== "string" || !body.trim()) {
    return res.status(400).json({ error: "Letter cannot be empty." });
  }

  const letter = await Letter.create({
    writerId: req.session.writerId,
    body: body.trim()
  });

  res.status(201).json(letter);
});
app.get("/api/letters", async (req, res) => {
  const letters = await Letter.find({
    status: "approved"
  }).select("title body createdAt status").sort({ createdAt: -1 });

  res.json(letters);
});

app.get("/api/letters/mine", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const letters = await Letter.find({
    writerId: req.session.writerId
  }).sort({ createdAt: -1 });

  res.json(letters);
});
app.delete("/api/letters/:id", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const letter = await Letter.findOneAndDelete({
    _id: req.params.id,
    writerId: req.session.writerId
  });

  if (!letter) {
    return res.status(404).json({ error: "Letter not found." });
  }

  await Response.deleteMany({ letterId: req.params.id });

  res.json({ message: "Letter withdrawn successfully." });
});
app.get("/api/moderation/letters", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const writer = await Writer.findById(req.session.writerId);

  if (!writer || writer.role !== "moderator") {
    return res.status(403).json({ error: "Moderator access required." });
  }

  const letters = await Letter.find({
    status: "pending"
  }).sort({ createdAt: -1 });

  res.json(letters);
});
app.patch("/api/moderation/letters/:id", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const writer = await Writer.findById(req.session.writerId);

  if (!writer || writer.role !== "moderator") {
    return res.status(403).json({ error: "Moderator access required." });
  }

  const { status, reason } = req.body || {};

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }

  const letter = await Letter.findOneAndUpdate(
    { _id: req.params.id, status: "pending" },
    {
      status,
      moderationReason: typeof reason === "string" ? reason.trim() : ""
    },
    { new: true }
  );

  if (!letter) {
    return res.status(404).json({ error: "Pending letter not found." });
  }

  res.json(letter);
});
// Express 5 forwards rejected async route promises to this handler.
app.get("/api/settings", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const writer = await Writer.findById(req.session.writerId)
    .select("penName privateDefault replyNotify");

  res.json(writer);
});

app.patch("/api/settings", async (req, res) => {
  if (!req.session.writerId) {
    return res.status(401).json({ error: "Please log in first." });
  }

  const { penName, privateDefault, replyNotify } = req.body || {};
  const updates = {};

  if (typeof penName === "string" && penName.trim()) {
    updates.penName = penName.trim();
  }

  if (typeof privateDefault === "boolean") {
    updates.privateDefault = privateDefault;
  }

  if (typeof replyNotify === "boolean") {
    updates.replyNotify = replyNotify;
  }

  const writer = await Writer.findByIdAndUpdate(
    req.session.writerId,
    updates,
    { new: true, runValidators: true }
  ).select("penName privateDefault replyNotify");

  res.json(writer);
});
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Send valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "Request is too large." });
  }
  res.status(503).json({ error: "Database unavailable. Check server." });
});

function safeMessage(error) {
  // Keep credentials out of terminal output if a driver includes a URI.
  return String(error.message).replace(/mongodb(?:\+srv)?:\/\/\S+/gi,
    "[connection string hidden]");
}

try {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("REPLACE") || uri.includes("<")) {
    throw new Error("Set MONGODB_URI in server/.env first.");
  }
  await mongoose.connect(uri, {
    dbName: "dear_stranger",
    serverSelectionTimeoutMS: 10000
  });
  console.log("MongoDB connected: dear_stranger");
  const port = Number(process.env.PORT || 5000);
  const server = app.listen(port, "127.0.0.1", () => {
    console.log(`API ready: http://127.0.0.1:${port}/api/health`);
  });
  server.on("error", async (error) => {
    console.error("Server error:", safeMessage(error));
    await mongoose.disconnect();
    process.exitCode = 1;
  });
} catch (error) {
  console.error("Startup failed:", error.name, safeMessage(error));
  console.error("Check .env, database user, IP access and DNS/network.");
  await mongoose.disconnect();
  process.exitCode = 1;
}
