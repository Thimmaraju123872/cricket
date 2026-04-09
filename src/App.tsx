/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, Environment, Float, Text3D, Center } from "@react-three/drei";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Users, Play, Table, Calendar, Search, Menu, X, ChevronRight, Settings, Plus, Minus, Save, ArrowLeft } from "lucide-react";

// --- 3D Components ---

function FloatingElement({ position, color }: { position: [number, number, number], color: string }) {
  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      <mesh position={position}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
    </Float>
  );
}

function Stadium() {
  return (
    <>
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <spotLight position={[-10, 20, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
      
      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
        <circleGeometry args={[20, 64]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.8} />
      </mesh>

      {/* Pitch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.99, 0]}>
        <planeGeometry args={[4, 12]} />
        <meshStandardMaterial color="#c2b280" />
      </mesh>

      {/* Boundary Line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.98, 0]}>
        <ringGeometry args={[18, 18.2, 64]} />
        <meshStandardMaterial color="white" />
      </mesh>

      <FloatingElement position={[-10, 5, -10]} color="#FF6321" />
      <FloatingElement position={[10, 8, -5]} color="#3b82f6" />
      <FloatingElement position={[-5, 12, 5]} color="#ef4444" />
      <FloatingElement position={[8, 4, 10]} color="#22c55e" />

      <Environment preset="night" />
    </>
  );
}

// --- UI Components ---

const NavItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all duration-300 ${
      active 
        ? "bg-orange-500 text-white shadow-lg shadow-orange-500/30 scale-105" 
        : "text-gray-400 hover:bg-white/5 hover:text-white"
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [liveMatch, setLiveMatch] = useState<any>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [pointsTable, setPointsTable] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [teamFilter, setTeamFilter] = useState("all");
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);

  // Scoring State
  const [score1, setScore1] = useState("");
  const [score2, setScore2] = useState("");
  const [overs, setOvers] = useState("");

  useEffect(() => {
    fetch("/api/teams").then(res => res.json()).then(setTeams);
    fetch("/api/players").then(res => res.json()).then(setPlayers);
    fetch("/api/live-score").then(res => res.json()).then(data => {
      setLiveMatch(data);
      setScore1(data.score1);
      setScore2(data.score2);
      setOvers(data.overs);
    });
    fetch("/api/schedule").then(res => res.json()).then(setSchedule);
    fetch("/api/points-table").then(res => res.json()).then(setPointsTable);

    const interval = setInterval(() => {
      fetch("/api/live-score").then(res => res.json()).then(setLiveMatch);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateScore = async () => {
    const res = await fetch("/api/live-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ score1, score2, overs })
    });
    const data = await res.json();
    setLiveMatch(data);
    alert("Score updated successfully!");
  };

  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (teamFilter === "all" || p.teamId === teamFilter)
  );

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/30 overflow-hidden">
      {/* 3D Background Layer */}
      <div className="fixed inset-0 z-0 opacity-40">
        <Canvas shadows camera={{ position: [0, 5, 15], fov: 50 }}>
          <Suspense fallback={null}>
            <Stadium />
            <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
          </Suspense>
        </Canvas>
      </div>

      {/* Navigation Rail */}
      <nav className="fixed left-0 top-0 bottom-0 w-72 bg-black/40 backdrop-blur-xl border-r border-white/10 z-50 hidden lg:flex flex-col p-8">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Trophy className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">UGADI CUP</h1>
        </div>

        <div className="flex flex-col gap-2">
          <NavItem icon={Play} label="Live Match" active={activeTab === "live"} onClick={() => setActiveTab("live")} />
          <NavItem icon={Table} label="Dashboard" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
          <NavItem icon={Users} label="Teams" active={activeTab === "teams"} onClick={() => setActiveTab("teams")} />
          <NavItem icon={Users} label="Players" active={activeTab === "players"} onClick={() => setActiveTab("players")} />
          <NavItem icon={Calendar} label="Schedule" active={activeTab === "schedule"} onClick={() => setActiveTab("schedule")} />
          <NavItem icon={Trophy} label="Points Table" active={activeTab === "points"} onClick={() => setActiveTab("points")} />
          <NavItem icon={Settings} label="Manual Scoring" active={activeTab === "scoring"} onClick={() => setActiveTab("scoring")} />
        </div>

        <div className="mt-auto">
          <div className="p-4 bg-gradient-to-br from-orange-500/20 to-transparent rounded-2xl border border-orange-500/20">
            <p className="text-xs text-orange-400 font-semibold uppercase tracking-wider mb-1">Next Match</p>
            <p className="text-sm font-medium">Thirumala vs Power Star</p>
            <p className="text-xs text-gray-400 mt-1">Tomorrow, 7:30 PM</p>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="lg:ml-72 min-h-screen relative z-10 p-6 lg:p-12 overflow-y-auto max-h-screen">
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <h2 className="text-4xl font-bold mb-2">Welcome Back, Champ! 🏏</h2>
                  <p className="text-gray-400">Catch up with the latest from Ugadi Cup 2026.</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search players..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 w-64 focus:outline-none focus:ring-2 focus:ring-orange-500/50 transition-all"
                    />
                  </div>
                </div>
              </header>

              {/* Live Score Highlight */}
              {liveMatch && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 bg-gradient-to-br from-orange-600 to-orange-800 rounded-[2rem] p-8 shadow-2xl shadow-orange-900/20 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-white/20 transition-all duration-700" />
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-6">
                        <span className="flex h-2 w-2 rounded-full bg-white animate-pulse" />
                        <span className="text-xs font-bold uppercase tracking-widest text-white/80">Live Now</span>
                      </div>
                      <div className="flex items-center justify-between mb-8">
                        <div className="text-center">
                          <img src={teams.find(t => t.id === liveMatch.team1)?.logo} className="w-20 h-20 object-contain mb-3 drop-shadow-2xl" alt="" referrerPolicy="no-referrer" />
                          <p className="font-bold text-xl uppercase">{liveMatch.team1}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-5xl font-black mb-2">{liveMatch.score1}</p>
                          <p className="text-white/60 text-sm font-medium">{liveMatch.overs} Overs</p>
                        </div>
                        <div className="text-center">
                          <img src={teams.find(t => t.id === liveMatch.team2)?.logo} className="w-20 h-20 object-contain mb-3 drop-shadow-2xl" alt="" referrerPolicy="no-referrer" />
                          <p className="font-bold text-xl uppercase">{liveMatch.team2}</p>
                        </div>
                      </div>
                      <button className="w-full bg-white text-orange-600 font-bold py-4 rounded-2xl hover:bg-orange-50 transition-colors flex items-center justify-center gap-2">
                        View Match Center <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>

                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8">
                    <h3 className="text-xl font-bold mb-6">Points Table</h3>
                    <div className="space-y-4">
                      {pointsTable.map((row, i) => (
                        <div key={row.teamId} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="text-gray-500 font-mono text-sm">{i + 1}</span>
                            <img src={teams.find(t => t.id === row.teamId)?.logo} className="w-8 h-8 object-contain" alt="" referrerPolicy="no-referrer" />
                            <span className="font-medium">{row.teamId.toUpperCase()}</span>
                          </div>
                          <div className="flex gap-4 text-sm font-bold">
                            <span className="text-gray-400">{row.points} PTS</span>
                            <span className="text-orange-500">{row.nrr}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button onClick={() => setActiveTab("points")} className="w-full mt-6 text-sm text-orange-500 font-bold hover:underline">View Full Table</button>
                  </div>
                </div>
              )}

              {/* Trending Players */}
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold">Trending Players</h3>
                  <button className="text-orange-500 text-sm font-bold hover:underline">View All</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {players.slice(0, 3).map(player => (
                    <div key={player.id} className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:border-orange-500/50 transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/10 relative">
                          <img src={player.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" referrerPolicy="no-referrer" />
                        </div>
                        <div>
                          <h4 className="font-bold text-lg">{player.name}</h4>
                          <p className="text-gray-400 text-sm">{player.role}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <img src={teams.find(t => t.id === player.teamId)?.logo} className="w-4 h-4 object-contain" alt="" referrerPolicy="no-referrer" />
                            <span className="text-xs font-bold text-orange-500 uppercase">{player.teamId}</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
                        <div className="text-center">
                          <p className="text-xs text-gray-500 uppercase font-bold mb-1">Runs</p>
                          <p className="font-bold">{player.runs}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-500 uppercase font-bold mb-1">SR</p>
                          <p className="font-bold">{player.strikeRate}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-500 uppercase font-bold mb-1">Avg</p>
                          <p className="font-bold">{(player.runs / player.matches).toFixed(1)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === "live" && (
            <motion.div
              key="live"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-12 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent" />
                
                <div className="text-center mb-12">
                  <span className="bg-orange-500/20 text-orange-500 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-orange-500/30">Match 42 • Live</span>
                  <h2 className="text-3xl font-black mt-4">UGADI CUP FINALS</h2>
                </div>

                <div className="flex items-center justify-between gap-8 mb-16">
                  <div className="flex-1 text-center">
                    <motion.img 
                      animate={{ rotateY: [0, 360] }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                      src={teams.find(t => t.id === liveMatch?.team1)?.logo} 
                      className="w-32 h-32 object-contain mx-auto mb-6 drop-shadow-[0_0_30px_rgba(236,28,36,0.3)]" 
                      alt="" referrerPolicy="no-referrer"
                    />
                    <h3 className="text-2xl font-black">{liveMatch?.team1.toUpperCase()}</h3>
                    <p className="text-gray-400 text-sm">{teams.find(t => t.id === liveMatch?.team1)?.name}</p>
                  </div>

                  <div className="text-center">
                    <div className="text-6xl font-black tracking-tighter mb-2">{liveMatch?.score1}</div>
                    <div className="text-orange-500 font-mono text-xl">{liveMatch?.overs} Overs</div>
                    <div className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Target: 186</div>
                  </div>

                  <div className="flex-1 text-center">
                    <motion.img 
                      animate={{ rotateY: [0, -360] }}
                      transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                      src={teams.find(t => t.id === liveMatch?.team2)?.logo} 
                      className="w-32 h-32 object-contain mx-auto mb-6 drop-shadow-[0_0_30px_rgba(0,75,160,0.3)]" 
                      alt="" referrerPolicy="no-referrer"
                    />
                    <h3 className="text-2xl font-black">{liveMatch?.team2.toUpperCase()}</h3>
                    <p className="text-gray-400 text-sm">{teams.find(t => t.id === liveMatch?.team2)?.name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 p-8 bg-white/5 rounded-[2rem] border border-white/5">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-4">Current Batsmen</p>
                    <div className="space-y-3">
                      {liveMatch?.batsmen.map((b: any, i: number) => (
                        <div key={i} className="flex justify-between items-center">
                          <span className={`font-bold ${b.onStrike ? "text-orange-500" : ""}`}>{b.name}{b.onStrike ? "*" : ""}</span>
                          <span className="font-mono">{b.runs} ({b.balls}) <span className="text-gray-500 text-xs ml-2">SR: {b.sr}</span></span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase mb-4">Current Bowler</p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-medium">{liveMatch?.bowler.name}</span>
                      <span className="font-mono">{liveMatch?.bowler.overs}-{liveMatch?.bowler.maidens}-{liveMatch?.bowler.runs}-{liveMatch?.bowler.wickets}</span>
                    </div>
                    <div className="flex gap-2">
                      {liveMatch?.recentBalls?.map((ball: string, i: number) => (
                        <div 
                          key={i} 
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black border ${
                            ball === "W" ? "bg-red-500 border-red-400" : 
                            ball === "6" || ball === "4" ? "bg-green-500 border-green-400" : 
                            "bg-white/10 border-white/10"
                          }`}
                        >
                          {ball}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "players" && (
            <motion.div
              key="players"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <h2 className="text-3xl font-bold">Players</h2>
                <div className="flex gap-4">
                  <select 
                    value={teamFilter}
                    onChange={(e) => setTeamFilter(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  >
                    <option value="all">All Teams</option>
                    {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input 
                      type="text" 
                      placeholder="Search..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPlayers.map(player => (
                  <div key={player.id} className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 hover:bg-white/10 transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-orange-500/20 transition-all" />
                    <div className="flex items-start justify-between mb-8">
                      <div className="w-24 h-24 rounded-3xl overflow-hidden bg-white/10 border border-white/10 p-1">
                        <img src={player.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" referrerPolicy="no-referrer" />
                      </div>
                      <div className="text-right">
                        <img src={teams.find(t => t.id === player.teamId)?.logo} className="w-12 h-12 object-contain ml-auto mb-2" alt="" referrerPolicy="no-referrer" />
                        <span className="text-xs font-black text-orange-500 uppercase tracking-widest">{player.teamId}</span>
                      </div>
                    </div>
                    <h3 className="text-2xl font-black mb-1">{player.name}</h3>
                    <p className="text-gray-400 font-medium mb-6">{player.role}</p>
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-black/20 rounded-2xl p-4">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Runs</p>
                        <p className="text-xl font-black">{player.runs}</p>
                      </div>
                      <div className="bg-black/20 rounded-2xl p-4">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">SR</p>
                        <p className="text-xl font-black text-orange-500">{player.strikeRate}</p>
                      </div>
                      <div className="bg-black/20 rounded-2xl p-4">
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Matches</p>
                        <p className="text-xl font-black">{player.matches}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "schedule" && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <h2 className="text-3xl font-bold mb-8">Match Schedule</h2>
              {schedule.map(match => (
                <div key={match.id} className="bg-white/5 border border-white/10 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-8 flex-1 justify-end">
                    <div className="text-right">
                      <p className="text-xl font-black">{teams.find(t => t.id === match.team1)?.name}</p>
                      <p className="text-orange-500 font-bold uppercase text-xs">{match.team1}</p>
                    </div>
                    <img src={teams.find(t => t.id === match.team1)?.logo} className="w-16 h-16 object-contain" alt="" referrerPolicy="no-referrer" />
                  </div>
                  
                  <div className="text-center px-8 border-x border-white/10">
                    <p className="text-2xl font-black text-gray-500">VS</p>
                    <p className="text-sm font-bold mt-2">{match.date}</p>
                    <p className="text-xs text-gray-400">{match.time} • {match.venue}</p>
                    {match.status === "Completed" && (
                      <p className="mt-4 text-orange-500 font-bold text-sm">{match.result}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-8 flex-1 justify-start">
                    <img src={teams.find(t => t.id === match.team2)?.logo} className="w-16 h-16 object-contain" alt="" referrerPolicy="no-referrer" />
                    <div>
                      <p className="text-xl font-black">{teams.find(t => t.id === match.team2)?.name}</p>
                      <p className="text-orange-500 font-bold uppercase text-xs">{match.team2}</p>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === "points" && (
            <motion.div
              key="points"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white/5 border border-white/10 rounded-[3rem] overflow-hidden"
            >
              <div className="p-12">
                <h2 className="text-3xl font-bold mb-8">Points Table</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/10 text-gray-500 text-xs font-black uppercase tracking-widest">
                        <th className="pb-6 pl-4">Pos</th>
                        <th className="pb-6">Team</th>
                        <th className="pb-6">P</th>
                        <th className="pb-6">W</th>
                        <th className="pb-6">L</th>
                        <th className="pb-6">NRR</th>
                        <th className="pb-6 pr-4 text-right">PTS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {pointsTable.map((row, i) => (
                        <tr key={row.teamId} className="group hover:bg-white/5 transition-colors">
                          <td className="py-6 pl-4 font-mono text-gray-500">{i + 1}</td>
                          <td className="py-6">
                            <div className="flex items-center gap-4">
                              <img src={teams.find(t => t.id === row.teamId)?.logo} className="w-10 h-10 object-contain" alt="" referrerPolicy="no-referrer" />
                              <span className="font-black text-lg">{teams.find(t => t.id === row.teamId)?.name}</span>
                            </div>
                          </td>
                          <td className="py-6 font-bold">{row.played}</td>
                          <td className="py-6 font-bold text-green-500">{row.won}</td>
                          <td className="py-6 font-bold text-red-500">{row.lost}</td>
                          <td className="py-6 font-mono text-gray-400">{row.nrr}</td>
                          <td className="py-6 pr-4 text-right">
                            <span className="bg-orange-500 text-white px-4 py-2 rounded-xl font-black">{row.points}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "teams" && (
            <motion.div
              key="teams"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {selectedTeam ? (
                <div className="space-y-8">
                  <button 
                    onClick={() => setSelectedTeam(null)}
                    className="flex items-center gap-2 text-orange-500 font-bold hover:underline"
                  >
                    <ArrowLeft size={20} /> Back to Teams
                  </button>
                  <div className="flex items-center gap-6 bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
                    <img src={teams.find(t => t.id === selectedTeam)?.logo} className="w-24 h-24 object-contain" alt="" />
                    <div>
                      <h2 className="text-4xl font-black">{teams.find(t => t.id === selectedTeam)?.name}</h2>
                      <p className="text-gray-400 font-bold uppercase tracking-widest">Owner: {teams.find(t => t.id === selectedTeam)?.owner}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {players.filter(p => p.teamId === selectedTeam).map(player => (
                      <div key={player.id} className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 hover:bg-white/10 transition-all group relative overflow-hidden">
                        <div className="flex items-start justify-between mb-8">
                          <div className="w-24 h-24 rounded-3xl overflow-hidden bg-white/10 border border-white/10 p-1">
                            <img src={player.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-orange-500 uppercase tracking-widest">SQUAD</span>
                          </div>
                        </div>
                        <h3 className="text-2xl font-black mb-1">{player.name}</h3>
                        <p className="text-gray-400 font-medium mb-6">{player.role}</p>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="bg-black/20 rounded-2xl p-4 text-center">
                            <p className="text-[10px] font-black text-gray-500 uppercase mb-1">Runs</p>
                            <p className="text-lg font-black">{player.runs}</p>
                          </div>
                          <div className="bg-black/20 rounded-2xl p-4 text-center">
                            <p className="text-[10px] font-black text-gray-500 uppercase mb-1">SR</p>
                            <p className="text-lg font-black text-orange-500">{player.strikeRate}</p>
                          </div>
                          <div className="bg-black/20 rounded-2xl p-4 text-center">
                            <p className="text-[10px] font-black text-gray-500 uppercase mb-1">Matches</p>
                            <p className="text-lg font-black">{player.matches}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {teams.map(team => (
                    <div 
                      key={team.id} 
                      onClick={() => setSelectedTeam(team.id)}
                      className="group relative aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-white/5 border border-white/10 hover:border-orange-500/50 transition-all cursor-pointer"
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-10" />
                      <img src={team.logo} className="absolute inset-0 w-full h-full object-contain p-12 opacity-20 group-hover:opacity-40 group-hover:scale-110 transition-all duration-700" alt="" referrerPolicy="no-referrer" />
                      <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
                        <img src={team.logo} className="w-16 h-16 object-contain mb-4" alt="" referrerPolicy="no-referrer" />
                        <h3 className="text-2xl font-black leading-tight mb-1">{team.name}</h3>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Owner: {team.owner}</p>
                        <div className="flex items-center gap-2 text-sm font-bold text-orange-500">
                          <span>View Squad</span>
                          <ChevronRight size={16} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "scoring" && (
            <motion.div
              key="scoring"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                  <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <Settings className="text-orange-500" /> Match Summary
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Team 1 Score</label>
                      <input 
                        type="text" 
                        value={score1}
                        onChange={(e) => setScore1(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Team 2 Score</label>
                      <input 
                        type="text" 
                        value={score2}
                        onChange={(e) => setScore2(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Overs</label>
                      <input 
                        type="text" 
                        value={overs}
                        onChange={(e) => setOvers(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10">
                  <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                    <Play className="text-orange-500" /> Ball-by-Ball
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-2">Current Bowler Name</label>
                      <input 
                        type="text" 
                        value={liveMatch?.bowler.name}
                        onChange={(e) => setLiveMatch({...liveMatch, bowler: {...liveMatch.bowler, name: e.target.value}})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Recent Balls (Over Tracker)</p>
                      <div className="flex gap-3">
                        {["0", "1", "2", "3", "4", "6", "W"].map(val => (
                          <button 
                            key={val}
                            onClick={() => {
                              const newBalls = [...(liveMatch.recentBalls || [])];
                              if (newBalls.length >= 6) newBalls.shift();
                              newBalls.push(val);
                              setLiveMatch({...liveMatch, recentBalls: newBalls});
                            }}
                            className="w-10 h-10 rounded-full bg-white/10 hover:bg-orange-500 transition-colors flex items-center justify-center font-bold"
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="pt-4">
                      <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-4">Batsmen on Strike</p>
                      <div className="space-y-2">
                        {liveMatch?.batsmen.map((b: any, i: number) => (
                          <button 
                            key={i}
                            onClick={() => {
                              const newBatsmen = liveMatch.batsmen.map((bat: any, idx: number) => ({
                                ...bat, onStrike: idx === i
                              }));
                              setLiveMatch({...liveMatch, batsmen: newBatsmen});
                            }}
                            className={`w-full p-4 rounded-2xl border flex justify-between items-center transition-all ${
                              b.onStrike ? "border-orange-500 bg-orange-500/10" : "border-white/10 bg-white/5"
                            }`}
                          >
                            <span className="font-bold">{b.name}</span>
                            {b.onStrike && <span className="text-[10px] font-black bg-orange-500 text-white px-2 py-1 rounded">STRIKE</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button 
                onClick={updateScore}
                className="w-full bg-orange-500 text-white font-black py-6 rounded-[2rem] hover:bg-orange-600 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-orange-500/40 text-xl"
              >
                <Save size={24} /> Sync All Live Data
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Nav */}
      <div className="lg:hidden fixed bottom-6 left-6 right-6 bg-black/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-4 flex justify-around z-50">
        <button onClick={() => setActiveTab("live")} className={activeTab === "live" ? "text-orange-500" : "text-gray-400"}><Play size={20} /></button>
        <button onClick={() => setActiveTab("dashboard")} className={activeTab === "dashboard" ? "text-orange-500" : "text-gray-400"}><Table size={20} /></button>
        <button onClick={() => setActiveTab("teams")} className={activeTab === "teams" ? "text-orange-500" : "text-gray-400"}><Users size={20} /></button>
        <button onClick={() => setActiveTab("players")} className={activeTab === "players" ? "text-orange-500" : "text-gray-400"}><Users size={20} /></button>
        <button onClick={() => setActiveTab("schedule")} className={activeTab === "schedule" ? "text-orange-500" : "text-gray-400"}><Calendar size={20} /></button>
        <button onClick={() => setActiveTab("points")} className={activeTab === "points" ? "text-orange-500" : "text-gray-400"}><Trophy size={20} /></button>
      </div>
    </div>
  );
}

