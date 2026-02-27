import express from "express";
import morgan from "morgan";
import http from "http";
import cors from "cors";
import { initChatModel } from "langchain";

const app = express();
const PORT = 8000;

app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

const llm = await initChatModel("qwen3:14b", {
  modelProvider: "ollama",
  baseUrl: "http://localhost:11434",
  temperature: 0,
});

const validateMessages = (messages) => {
  if (!messages) {
    const error = new Error("messages 를 입력하세요");
    error.status = 400;
    throw error;
  }

  const isString = typeof messages === "string";
  const isArray = Array.isArray(messages);

  if (!isString && !isArray) {
    const error = new Error("string 또는 array 만 지원합니다.");
    error.status = 400;
    throw error;
  }

  if (isString) {
    const trimmed = messages.trim();
    if (!trimmed) {
      const error = new Error("빈 string 입니다.");
      error.status = 400;
      throw error;
    }
    return trimmed;
  }

  if (isArray && messages.length === 0) {
    const error = new Error("빈 array 입니다.");
    error.status = 400;
    throw error;
  }

  return messages;
};

app.post("/api/v1/chat", async (req, res) => {
  try {
    const messages = validateMessages(req.body.messages);

    const response = await llm.invoke(messages);

    return res.status(201).json({ answer: response.content });
  } catch (error) {
    return res.status(error.status || 500).json({ error: error.message });
  }
});

const server = http.createServer(app);

server.listen(PORT, () => console.log(`This server is listening on ${PORT}`));
