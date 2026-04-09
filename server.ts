import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock Data
  const teams = [
    { id: "thirumala", name: "Thirumala Cricketers", owner: "Shanthakumar Shetty", logo: "https://picsum.photos/seed/thirumala/200/200", color: "#3b82f6" },
    { id: "powerstar", name: "Power Star Cricketers", owner: "Ranganna", logo: "https://picsum.photos/seed/powerstar/200/200", color: "#ef4444" },
    { id: "toxic", name: "Toxic Cricketers", owner: "Ramesh Anna", logo: "https://picsum.photos/seed/toxic/200/200", color: "#1f2937" },
    { id: "bg", name: "BG Cricketers", owner: "Srinivas", logo: "https://picsum.photos/seed/bg/200/200", color: "#22c55e" },
  ];

  const players = [
    // Thirumala Cricketers
    ...["Vanda (C)", "Kantanna", "Gowtham", "Madhukiran", "Mantha", "Chiranjeevi", "Kumar Vaali (VC)", "Girish Kaada", "Prakash", "Krishna", "Pilili", "Ajaya Muldi", "Gurumurthy"].map((name, i) => ({
      id: `t${i}`, name, teamId: "thirumala", role: name.includes("(C)") ? "Captain" : name.includes("(VC)") ? "Vice-Captain" : "Player",
      runs: Math.floor(Math.random() * 1000) + 200, matches: Math.floor(Math.random() * 20) + 10, strikeRate: (Math.random() * 30 + 145).toFixed(1),
      image: `https://picsum.photos/seed/t${i}/200/200`
    })),
    // Power Star Cricketers
    ...["Mahalingappa (C)", "Likith", "Adduri (VC)", "Umesh", "Karthik Dappa", "Venkatesh", "Hareeshanna", "Seenanna (Auto)", "Nagesh", "Mareesh", "Santhu", "Madhu", "Kali Raghu", "Shantanna (Shop)"].map((name, i) => ({
      id: `p${i}`, name, teamId: "powerstar", role: name.includes("(C)") ? "Captain" : name.includes("(VC)") ? "Vice-Captain" : "Player",
      runs: Math.floor(Math.random() * 1000) + 200, matches: Math.floor(Math.random() * 20) + 10, strikeRate: (Math.random() * 30 + 145).toFixed(1),
      image: `https://picsum.photos/seed/p${i}/200/200`
    })),
    // Toxic Cricketers
    ...["Mahesh (C)", "Thippeswamy (VC)", "Sudeep", "Siddesh M", "Thimma", "Kaata", "Pradeep Anna", "Gunda Pavana", "Darshi", "Shobith", "Govinda", "Kata 90", "Ramu"].map((name, i) => ({
      id: `tx${i}`, name, teamId: "toxic", role: name.includes("(C)") ? "Captain" : name.includes("(VC)") ? "Vice-Captain" : "Player",
      runs: Math.floor(Math.random() * 1000) + 200, matches: Math.floor(Math.random() * 20) + 10, strikeRate: (Math.random() * 30 + 145).toFixed(1),
      image: `https://picsum.photos/seed/tx${i}/200/200`
    })),
    // BG Cricketers
    ...["Shiva Murthy (C)", "Shiva (VC)", "Eranna", "Manu", "Karya (Kalpi)", "Akasha", "Hatti", "Srinivas", "Rocky", "Sidda", "Thimma (Yashu)", "Katesh", "Giri"].map((name, i) => ({
      id: `bg${i}`, name, teamId: "bg", role: name.includes("(C)") ? "Captain" : name.includes("(VC)") ? "Vice-Captain" : "Player",
      runs: Math.floor(Math.random() * 1000) + 200, matches: Math.floor(Math.random() * 20) + 10, strikeRate: (Math.random() * 30 + 145).toFixed(1),
      image: `https://picsum.photos/seed/bg${i}/200/200`
    })),
  ];

  const pointsTable = [
    { teamId: "thirumala", played: 12, won: 8, lost: 4, points: 16, nrr: "+0.821" },
    { teamId: "powerstar", played: 12, won: 7, lost: 5, points: 14, nrr: "+0.450" },
    { teamId: "toxic", played: 12, won: 5, lost: 7, points: 10, nrr: "-0.120" },
    { teamId: "bg", played: 12, won: 4, lost: 8, points: 8, nrr: "-1.150" },
  ];

  const schedule = [
    { id: "s1", team1: "thirumala", team2: "powerstar", date: "2026-04-10", time: "19:30", venue: "Stadium A", status: "Upcoming" },
    { id: "s2", team1: "toxic", team2: "bg", date: "2026-04-11", time: "19:30", venue: "Stadium B", status: "Upcoming" },
    { id: "s3", team1: "thirumala", team2: "toxic", date: "2026-04-08", time: "19:30", venue: "Stadium A", status: "Completed", result: "Thirumala won by 24 runs" },
  ];

  let liveMatch = {
    id: "m1",
    team1: "thirumala",
    team2: "powerstar",
    score1: "192/3",
    score2: "156/4",
    overs: "16.4",
    status: "Live",
    batsmen: [
      { id: "t0", name: "Vanda", runs: 84, balls: 42, sr: 200.0, onStrike: true },
      { id: "t6", name: "Kumar Vaali", runs: 12, balls: 8, sr: 150.0, onStrike: false }
    ],
    bowler: { name: "Umesh", overs: "3.2", maidens: 0, runs: 24, wickets: 2 },
    recentBalls: ["1", "4", "W", "0", "6", "2"]
  };

  // API Routes
  app.get("/api/teams", (req, res) => res.json(teams));
  app.get("/api/players", (req, res) => res.json(players));
  app.get("/api/schedule", (req, res) => res.json(schedule));
  app.get("/api/points-table", (req, res) => res.json(pointsTable));
  app.get("/api/live-score", (req, res) => res.json(liveMatch));

  app.post("/api/live-score", (req, res) => {
    liveMatch = { ...liveMatch, ...req.body };
    res.json(liveMatch);
  });

  app.post("/api/points-table", (req, res) => {
    const { teamId, updates } = req.body;
    const index = pointsTable.findIndex(p => p.teamId === teamId);
    if (index !== -1) {
      pointsTable[index] = { ...pointsTable[index], ...updates };
    }
    res.json(pointsTable);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
