// COMPONENT SERVER 3 - KHỞI ĐỘNG + ĐƯỜNG DẪN /api/chat
// Nhận câu hỏi từ trình duyệt, ghép tin nhắn (prompt.js), hỏi AI (openrouter.js), trả kết quả về.
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { taoDanhSachTinNhan } = require("./prompt");
const { hoiAI } = require("./openrouter");

const app = express();
// Chỉ nhận trang chạy trên chính máy này, để web lạ không xài ké API key của mình
app.use(cors({ origin: /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/ }));
app.use(express.json({ limit: "100kb" }));

const PORT = process.env.PORT || 8787;
const API_KEY = process.env.OPENROUTER_API_KEY;

app.post("/api/chat", async (req, res) => {
  if (!API_KEY) {
    return res.status(500).json({ error: "Server chưa cấu hình OPENROUTER_API_KEY (xem .env.example)." });
  }

  const body = req.body || {};
  const cauHoi = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  if (!cauHoi) {
    return res.status(400).json({ error: "Thiếu nội dung câu hỏi." });
  }

  // Trả lời đúng: gửi chữ thường, từng mẩu một. Lỗi ngay từ đầu: gửi JSON { error }.
  try {
    await hoiAI(API_KEY, taoDanhSachTinNhan(cauHoi, body.history, body.boiCanh, body.cheDo), function (chu) {
      if (!res.headersSent) res.type("text/plain; charset=utf-8");
      res.write(chu);
    });
    if (!res.headersSent) return res.status(502).json({ error: "AI không trả lời gì, thử hỏi lại nhé." });
    res.end();
  } catch (err) {
    console.error("Loi server:", err.message);
    if (res.headersSent) return res.end("\n\n*(Mất kết nối giữa chừng, bạn hỏi lại nhé.)*");
    let loi = "Không gọi được AI, thử lại sau.";
    if (err.status === 401) loi = "API key OpenRouter sai hoặc đã bị xóa.";
    if (err.status === 402) loi = "Tài khoản OpenRouter đã hết tiền.";
    if (err.status === 429) loi = "Hỏi nhanh quá, chờ một chút rồi thử lại.";
    res.status(502).json({ error: loi });
  }
});

app.listen(PORT, "localhost", () => {
  console.log("AlgoViet AI server dang chay tai http://localhost:" + PORT);
  if (!API_KEY) console.warn("CANH BAO: chua co OPENROUTER_API_KEY trong .env - chat se bao loi.");
});
