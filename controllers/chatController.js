// controllers/chatController.js

import { generateSessionId } from "../utils/helpers.js";
import sessionManager from "../utils/sessionManager.js";
import { retrieveRelevantPassages } from "../services/vectorStore.js";
import { generateResponse } from "../services/geminiService.js";

export const sendMessage = async (req, res) => {
  try {
    const { message, sessionId: clientSessionId } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Generate a new session ID if not provided
    const sessionId = clientSessionId || generateSessionId();

    // Fetch existing session history
    const existingHistory = await sessionManager.getSessionHistory(sessionId);

    // If session does not exist yet, add an optional system message
    if (!existingHistory || existingHistory.length === 0) {
      await sessionManager.saveMessage(sessionId, "system", "Session started");
    }

    // Save user message
    await sessionManager.saveMessage(sessionId, "user", message);

    // Retrieve relevant passages from vector store
    const relevantPassages = await retrieveRelevantPassages(message, 5);

    // Generate assistant response using Gemini
    const response = await generateResponse(message, relevantPassages);

    // Save assistant response
    await sessionManager.saveMessage(sessionId, "assistant", response);

    // Return response with sessionId
    res.json({
      response,
      sessionId,
      relevantArticles: relevantPassages.map((p) => p.metadata), // Optional
    });
  } catch (error) {
    console.error("Error in sendMessage:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = await sessionManager.getSessionHistory(sessionId);
    res.json({ history });
  } catch (error) {
    console.error("Error in getHistory:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const clearHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    await sessionManager.clearSession(sessionId);
    res.json({ message: "Session cleared successfully" });
  } catch (error) {
    console.error("Error in clearHistory:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
