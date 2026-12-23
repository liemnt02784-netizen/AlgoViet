// COMPONENT SERVER 2 - GỌI OPENROUTER
// Chỉ file này cầm API key và nói chuyện với OpenRouter.
// OpenRouter trả lời theo kiểu "chảy từng chữ" (stream): AI nghĩ ra chữ nào thì gửi chữ đó về ngay,
// nên người dùng thấy câu trả lời hiện dần, không phải nhìn 3 chấm nhảy.

const MODEL = process.env.AI_MODEL || "deepseek/deepseek-chat"; // DeepSeek-V3 bản trả phí, giá rất rẻ

// Mỗi khi có thêm chữ thì gọi coChu(chu)
async function hoiAI(apiKey, danhSachTinNhan, coChu) {
  const phanHoi = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
      "HTTP-Referer": "http://localhost:8765",
      "X-Title": "AlgoViet",
    },
    body: JSON.stringify({ model: MODEL, messages: danhSachTinNhan, temperature: 0.3, max_tokens: 1200, stream: true }),
    signal: AbortSignal.timeout(60000), // quá 60 giây thì bỏ, không để người dùng chờ mãi
  });

  if (!phanHoi.ok) {
    console.error("Loi tu OpenRouter:", phanHoi.status, (await phanHoi.text()).slice(0, 300));
    const loi = new Error("OpenRouter tra ve loi " + phanHoi.status);
    loi.status = phanHoi.status;
    throw loi;
  }

  // Dữ liệu về theo từng dòng:  data: {"choices":[{"delta":{"content":"chữ"}}]}
  // Một mẩu mạng có thể bị cắt giữa dòng, nên phần chưa đủ dòng được giữ lại trong "dem".
  const giaiMa = new TextDecoder();
  let dem = "";
  for await (const mau of phanHoi.body) {
    dem += giaiMa.decode(mau, { stream: true });
    const cacDong = dem.split("\n");
    dem = cacDong.pop();
    for (const dong of cacDong) {
      const noiDung = dong.trim();
      if (!noiDung.startsWith("data:") || noiDung === "data: [DONE]") continue;
      const goi = JSON.parse(noiDung.slice(5));
      if (goi.error) throw new Error(goi.error.message || "loi giua chung");
      const chu = goi.choices && goi.choices[0] && goi.choices[0].delta && goi.choices[0].delta.content;
      if (chu) coChu(chu);
    }
  }
}

module.exports = { hoiAI };
