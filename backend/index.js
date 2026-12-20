require("dotenv").config();

const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { authenticationToken } = require("./utilities");
const User = require("./models/user.model.js");
const Note = require("./models/note.model.js");

const app = express();

app.use(express.json());
app.use(cors({ origin: "*" }));

app.get("/", (req, res) => {
  res.json({ data: "Hello World" });
});

function createAccessToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), email: user.email },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: "7d" },
  );
}

function toSafeUser(user) {
  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    createOn: user.createOn,
  };
}

app.post("/create-account", async (req, res) => {
  try {
    const { fullName, email, password } = req.body ?? {};

    if (typeof fullName !== "string" || !fullName.trim()) {
      return res
        .status(400)
        .json({ error: true, message: "Full name is required" });
    }

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return res
        .status(400)
        .json({ error: true, message: "A valid email is required" });
    }


    if (typeof password !== "string" || !password) {
      return res
        .status(400)
        .json({ error: true, message: "Password is required" });
    }
    
    if (!process.env.ACCESS_TOKEN_SECRET) {
      console.error("ACCESS_TOKEN_SECRET is missing from the environment.");
      return res
        .status(500)
        .json({ error: true, message: "Account creation is not configured" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) {
      return res
        .status(409)
        .json({ error: true, message: "User already exists" });
    }

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
    });
    return res.status(201).json({
      error: false,
      user: toSafeUser(user),
      accessToken: createAccessToken(user),
      message: "Account created successfully",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ error: true, message: "User already exists" });
    }
    console.error("Could not create account:", error.message);
    return res
      .status(500)
      .json({ error: true, message: "Could not create account" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res
        .status(400)
        .json({ error: true, message: "Email and password are required" });
    }
    if (!process.env.ACCESS_TOKEN_SECRET) {
      console.error("ACCESS_TOKEN_SECRET is missing from the environment.");
      return res
        .status(500)
        .json({ error: true, message: "Login is not configured" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || user.password !== password) {
      return res
        .status(401)
        .json({ error: true, message: "Invalid email or password" });
    }
    return res.json({
      error: false,
      user: toSafeUser(user),
      accessToken: createAccessToken(user),
      message: "Login successful",
    });
  } catch (error) {
    console.error("Could not log in:", error.message);
    return res.status(500).json({ error: true, message: "Could not log in" });
  }
});

app.get("/get-user", authenticationToken, async (req, res) => {
  try {
    const isUser = await User.findById(req.user.userId);
    if (!isUser) {
      return res
        .status(401)
        .json({ error: true, message: "User not found" });
    }

    return res.json({
      error: false,
      user: toSafeUser(isUser),
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res
        .status(401)
        .json({ error: true, message: "Invalid user" });
    }
    console.error("Could not fetch user:", error.message);
    return res
      .status(500)
      .json({ error: true, message: "Could not fetch user" });
  }
});

app.post("/add-note", authenticationToken, async (req, res) => {
  try {
    const { title, content, tags = [], isPinned = false } = req.body ?? {};
    if (typeof title !== "string" || !title.trim()) {
      return res
        .status(400)
        .json({ error: true, message: "Title is required" });
    }
    if (typeof content !== "string" || !content.trim()) {
      return res
        .status(400)
        .json({ error: true, message: "Content is required" });
    }
    if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== "string")) {
      return res
        .status(400)
        .json({ error: true, message: "Tags must be a list of text values" });
    }

    const note = await Note.create({
      title: title.trim(),
      content: content.trim(),
      tags,
      isPinned: Boolean(isPinned),
      userId: req.user.userId,
    });

    return res
      .status(201)
      .json({ error: false, note, message: "Note added successfully" });
  } catch (error) {
    console.error("Could not add note:", error.message);
    return res.status(500).json({ error: true, message: "Could not add note" });
  }
});

app.put("/edit-note/:id", authenticationToken, async (req, res) => {
  try {
    const { title, content, tags } = req.body ?? {};
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return res
        .status(400)
        .json({ error: true, message: "Title and content are required" });
    }
    if (
      tags !== undefined &&
      (!Array.isArray(tags) || tags.some((tag) => typeof tag !== "string"))
    ) {
      return res
        .status(400)
        .json({ error: true, message: "Tags must be a list of text values" });
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      {
        title: title.trim(),
        content: content.trim(),
        ...(tags === undefined ? {} : { tags }),
      },
      { new: true, runValidators: true },
    );

    if (!note) {
      return res.status(404).json({ error: true, message: "Note not found" });
    }

    return res.json({
      error: false,
      note,
      message: "Note updated successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ error: true, message: "Note not found" });
    }
    console.error("Could not update note:", error.message);
    return res
      .status(500)
      .json({ error: true, message: "Could not update note" });
  }
});

app.get("/get-all-notes", authenticationToken, async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user.userId }).sort({
      isPinned: -1,
      createdOn: -1,
    });
    return res.json({ error: false, notes });
  } catch (error) {
    console.error("Could not fetch notes:", error.message);
    return res
      .status(500)
      .json({ error: true, message: "Could not fetch notes" });
  }
});

app.delete("/delete-note/:id", authenticationToken, async (req, res) => {
  try {
    const note = await Note.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.userId,
    });
    if (!note) {
      return res.status(404).json({ error: true, message: "Note not found" });
    }
    return res.json({ error: false, message: "Note deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ error: true, message: "Note not found" });
    }
    console.error("Could not delete note:", error.message);
    return res
      .status(500)
      .json({ error: true, message: "Could not delete note" });
  }
});

app.patch(
  "/update-note-pinned-status/:id",
  authenticationToken,
  async (req, res) => {
    try {
      const { isPinned } = req.body ?? {};
      if (typeof isPinned !== "boolean") {
        return res
          .status(400)
          .json({ error: true, message: "isPinned must be true or false" });
      }
      const note = await Note.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.userId },
        { isPinned },
        { new: true, runValidators: true },
      );
      if (!note) {
        return res.status(404).json({ error: true, message: "Note not found" });
      }
      return res.json({
        error: false,
        note,
        message: "Note pin updated successfully",
      });
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(404).json({ error: true, message: "Note not found" });
      }
      console.error("Could not update note pin:", error.message);
      return res
        .status(500)
        .json({ error: true, message: "Could not update note pin" });
    }
  },
);

async function startServer() {
  const connectionString = process.env.MONGODB_URI;
  if (!connectionString) {
    console.error(
      "MONGODB_URI is missing. Add it to .env before starting the server.",
    );
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(connectionString, {
      serverSelectionTimeoutMS: 10_000,
    });
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Could not connect to MongoDB:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
