const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors()); // 允許你的 GDevelop 遊戲跨網域呼叫
app.use(express.json());

// 連接資料庫（從 Render 的環境變數讀取網址）
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('資料庫連接成功'))
  .catch(err => console.error('資料庫連接失敗:', err));

// 定義排行榜資料結構
const ScoreSchema = new mongoose.Schema({
  username: { type: String, required: true },
  score: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Score = mongoose.model('Score', ScoreSchema);

// 路由 A：新增分數 (POST)
app.post('/api/scores', async (req, res) => {
  try {
    const { username, score } = req.body;
    const newScore = new Score({ username, score: Number(score) });
    await newScore.save();
    res.status(201).json({ message: '分數上傳成功！' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 路由 B：取得前 10 名排行榜 (GET)
app.get('/api/scores', async (req, res) => {
  try {
    const topScores = await Score.find()
      .sort({ score: -1 }) // 按分數由高到低排序
      .limit(10);          // 只取前 10 名
    res.json(topScores);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 綁定 Render 要求的 Port
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`伺服器運行於 Port: ${PORT}`));
