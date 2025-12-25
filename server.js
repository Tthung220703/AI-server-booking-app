const express = require("express");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const API_KEY = "AIzaSyDU9St4jR9KzG7WkGCjubUcQENrvV0Kq88";

// 🟢 Cấu hình này là chắc chắn nhất cho bản Free Tier
const MODEL = "gemini-flash-latest"; // Thêm "-latest" để lấy bản cập nhật mới nhất
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;


async function checkMyModels() {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  
  console.log("--- DANH SÁCH MODEL BẠN ĐƯỢC DÙNG ---");
  if (data.models) {
    data.models.forEach(m => console.log(`👉 Name: ${m.name} | Methods: ${m.supportedGenerationMethods}`));
  } else {
    console.log("❌ Không tìm thấy model nào. Lỗi:", data);
  }
}
checkMyModels();

app.post("/api/gemini", async (req, res) => {
  try {
    if (!API_KEY || API_KEY.startsWith("AIzaSyD4R")) {
       console.warn("⚠️ Cảnh báo: Bạn có thể đang dùng Key cũ đã bị lộ hoặc sai project.");
    }

    const response = await fetch(`${GEMINI_URL}?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      // Nếu vẫn lỗi 404, log này sẽ cho biết chính xác model nào đang bị lỗi
      console.error("❌ Chi tiết lỗi Google:", JSON.stringify(data, null, 2));
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (err) {
    console.error("❌ Lỗi Proxy:", err.message);
    res.status(500).json({ error: "Proxy failure" });
  }
});

app.listen(5001, () => {
  console.log("🚀 Server chạy tại http://localhost:5001");
});