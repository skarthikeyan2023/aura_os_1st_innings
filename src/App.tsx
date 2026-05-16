import { useEffect, useState } from 'react';
import { db } from './firebase.ts';
import { collection, onSnapshot, doc } from 'firebase/firestore';
import IndiaMap from './components/IndiaMap.tsx';

export default function App() {
  const [matchData, setMatchData] = useState<any>(null);
  const [ritual, setRitual] = useState<any>(null);
  const [reasoningLog, setReasoningLog] = useState<string[]>([]);
  const [syncPhase, setSyncPhase] = useState<'IDLE' | 'DETECTION' | 'SYNC' | 'ACTIVE'>('IDLE');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [overlayActive, setOverlayActive] = useState<string | null>(null);

  useEffect(() => {
    if (matchData?.reasoning) {
      setReasoningLog((prev) => [matchData.reasoning, ...prev].slice(0, 8));
      setSyncPhase('DETECTION');
    }
  }, [matchData]);

  useEffect(() => {
    let timer: any;
    if (ritual && ritual.trigger_at) {
      const target = ritual.trigger_at;
      timer = setInterval(() => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((target - now) / 1000));
        setTimeLeft(diff);
        
        if (diff === 0) {
          if (syncPhase !== 'ACTIVE') {
            setOverlayActive(ritual.type);
            setTimeout(() => setOverlayActive(null), 3000);
            setSyncPhase('ACTIVE');
            if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 500]);

            // Ritual Audio Cues
            try {
              let audioUrl = '';
              if (ritual.type === 'HEARTBEAT_SYNC') {
                  audioUrl = 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3'; // Low pulse
              } else if (ritual.type === 'DEATH_OVER_CARNAGE' || ritual.type === 'RECOVERY_RALLY') {
                  audioUrl = 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'; // Crow roar / surge
              }
              if (audioUrl) {
                  const audio = new Audio(audioUrl);
                  audio.volume = 0.5;
                  audio.play().catch(() => {});
              }
            } catch (e) {}
          }
        } else if (diff <= 3) {
            setSyncPhase('SYNC');
        } else {
            setSyncPhase('DETECTION');
        }
      }, 1000);
    } else {
      setTimeLeft(null);
      setSyncPhase('IDLE');
    }
    return () => clearInterval(timer);
  }, [ritual, syncPhase]);

  useEffect(() => {
    console.log("App: Initializing Firestore listeners");
    const unsubscribeMatch = onSnapshot(doc(db, 'matches', 'live'), (docSnapshot) => {
      if (docSnapshot.exists()) {
        const data = docSnapshot.data();
        console.log("App: Match data received", data);
        setMatchData(data);
      } else {
        console.log("App: No match data found at matches/live");
      }
    }, (error) => {
        console.error("App: Match listener error", error);
    });

    const unsubscribeRitual = onSnapshot(doc(db, 'rituals', 'active'), (docSnapshot) => {
        if (docSnapshot.exists()) {
            const data = docSnapshot.data();
            console.log("App: Ritual data received", data);
            setRitual(data);
        } else {
            console.log("App: No ritual data found at rituals/active");
        }
    }, (error) => {
        console.error("App: Ritual listener error", error);
    });

    return () => {
      unsubscribeMatch();
      unsubscribeRitual();
    }
  }, []);

  const [isPulseActive, setIsPulseActive] = useState(false);
  const [heatmapData, setHeatmapData] = useState([
    { city: "Tamil Nadu", base: 92, col: "yellow" },
    { city: "Karnataka", base: 47, col: "blue" },
    { city: "Uttar Pradesh", base: 64, col: "green" },
    { city: "Maharashtra", base: 78, col: "blue" },
    { city: "Delhi", base: 85, col: "yellow" },
    { city: "West Bengal", base: 56, col: "blue" },
    { city: "Gujarat", base: 42, col: "green" },
    { city: "Rajasthan", base: 38, col: "green" },
    { city: "Kerala", base: 45, col: "blue" },
    { city: "Telangana", base: 68, col: "yellow" },
    { city: "Andhra Pradesh", base: 52, col: "blue" },
    { city: "Jammu & Kashmir", base: 12, col: "green" },
    { city: "Himachal", base: 24, col: "blue" },
    { city: "Uttarakhand", base: 31, col: "blue" },
    { city: "Punjab", base: 45, col: "yellow" },
    { city: "Haryana", base: 52, col: "yellow" },
    { city: "Madhya Pradesh", base: 38, col: "blue" },
    { city: "Chhattisgarh", base: 15, col: "green" },
    { city: "Bihar", base: 22, col: "green" },
    { city: "Odisha", base: 18, col: "green" }
  ]);

  const avgEnergy = Math.round(heatmapData.reduce((acc, item) => acc + (item.current || item.base), 0) / heatmapData.length);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsPulseActive(true);
      setTimeout(() => setIsPulseActive(false), 800);

      setHeatmapData(prev => prev.map(item => {
        // More sophisticated fluctuation: base + trending towards a goal with noise
        const noise = Math.random() * 6 - 3;
        const trend = (avgEnergy > 70) ? Math.random() * 2 : Math.random() * -2;
        const newEnergy = Math.min(100, Math.max(5, (item.current || item.base) + noise + trend));
        
        return {
          ...item,
          current: newEnergy
        };
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, [avgEnergy]);

  const triggerRoar = async () => {
    // Play sound if available
    try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
        audio.play().catch(() => {});
    } catch (e) {}

    setOverlayActive("MANUAL_ROAR");
    setTimeout(() => setOverlayActive(null), 2000);
    if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 300]);
  };

  return (
    <div className={`min-h-screen bg-[#0A0A0B] text-white flex flex-col font-mono border-4 border-[#1A1A1E] transition-all duration-500 relative overflow-hidden`}>
      {overlayActive && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-amber-500/10 pointer-events-none ritual-overlay-active">
            <div className="text-6xl font-black text-amber-500 uppercase tracking-widest animate-ritual-breathe">
                {overlayActive} ACTIVE
            </div>
        </div>
      )}
      <div className="scanline"></div>
      <header className="h-16 border-b border-[#2A2A2E] bg-[#0F0F12] flex items-center justify-between px-6">
        <h1 className="text-xl font-bold tracking-widest uppercase text-cyan-400">AuraOS // Realtime Crowd Orchestration</h1>
        <div className="flex gap-6 text-xs text-gray-500">
            <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <p>SWARM NODES: 128 CONNECTED</p>
            </div>
            <p className="border-l border-gray-800 pl-4">CSK 153/5 • 18.0 OVERS</p>
            <p className="text-amber-500">NATIONAL ENERGY: {avgEnergy}% <span className="animate-pulse">●</span></p>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-12 gap-1 p-1 bg-[#1A1A1E]">
        <section className="col-span-12 md:col-span-4 bg-[#0F0F12] p-4 flex flex-col gap-4 border border-[#2A2A2E]">
          <h2 className="text-xs font-bold text-gray-500 uppercase border-b border-[#2A2A2E] pb-2">01 / AI Vision Log</h2>
          <div className="bg-gray-900 p-4 border border-[#3A3A3E] h-full font-mono text-xs overflow-y-auto space-y-2">
            {reasoningLog.length > 0 ? (
                reasoningLog.map((log, i) => <p key={i} className={i === 0 ? "text-cyan-400" : "text-gray-500"}>{`> ${log}`}</p>)
            ) : (
                <p className="text-gray-600 animate-pulse-slow">{'> Analyzing match momentum...'}</p>
            )}
          </div>
        </section>

        <section className="col-span-12 md:col-span-4 bg-[#0F0F12] p-4 flex flex-col gap-4 border border-[#2A2A2E]">
          <h2 className="text-xs font-bold text-gray-500 uppercase border-b border-[#2A2A2E] pb-2">02 / National Heatmap</h2>
          <div className={`transition-all duration-1000 ${isPulseActive ? 'brightness-125' : 'brightness-100'}`}>
            <IndiaMap data={heatmapData as any} />
          </div>
          <div className="grid grid-cols-1 gap-3 overflow-y-auto max-h-[200px] mt-2 scrollbar-thin scrollbar-thumb-gray-800">
            {heatmapData.map(item => (
                <div key={item.city} className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                        <span className={item.city === "Tamil Nadu" ? "text-amber-400 font-bold" : "text-gray-400"}>
                            {item.city} {item.city === "Tamil Nadu" && " (LIVE)"}
                        </span>
                        <span className="text-cyan-400 font-mono">{(item.current || item.base).toFixed(1)}%</span>
                    </div>
                    <div className={`h-1.5 bg-[#1A1A1E] border border-gray-800 overflow-hidden`}>
                        <div 
                            className={`h-full transition-all duration-700 ease-out ${item.city === "Tamil Nadu" ? 'animate-heat-pulse' : 'animate-pulse-slow opacity-80'}`} 
                            style={{ 
                                width: `${item.current || item.base}%`,
                                backgroundColor: item.col === "yellow" ? "#f59e0b" : item.col === "blue" ? "#3b82f6" : "#22c55e"
                            }}
                        ></div>
                    </div>
                </div>
            ))}
          </div>
        </section>

        <section className="col-span-12 md:col-span-4 bg-[#0F0F12] p-4 flex flex-col gap-4 border border-[#2A2A2E] relative h-full">
          <h2 className="text-xs font-bold text-gray-500 uppercase border-b border-[#2A2A2E] pb-2">03 / Ritual Sync</h2>
          <div className={`flex flex-col items-center justify-center flex-1 border ${ritual ? (timeLeft === 0 ? 'border-amber-500' : 'border-cyan-500') : 'border-gray-800'} bg-[#1A1A1E] relative overflow-hidden transition-colors duration-500`}>
            {ritual ? (
              <>
                <p className={`text-xs ${timeLeft === 0 ? 'text-amber-500' : 'text-cyan-400'} uppercase tracking-widest mb-2 z-10`}>{ritual.type}</p>
                <p className={`text-5xl font-black text-white p-2 z-10 transition-all ${syncPhase === 'SYNC' ? 'scale-125' : ''}`}>
                    {timeLeft !== null && timeLeft > 0 ? timeLeft : (timeLeft === 0 ? 'ACTIVE' : 'SYNCING')}
                </p>
                <div className="text-[10px] text-gray-500 mt-4 z-10 uppercase flex flex-col items-center gap-1">
                    <div>AI CONFIDENCE: 98%</div>
                    <div>LATENCY: 182ms</div>
                </div>
                {/* Visual heart beat line placeholder */}
                <div className="absolute bottom-10 left-0 w-full h-12 flex items-end gap-1 px-4 opacity-30">
                    {[...Array(20)].map((_, i) => (
                        <div 
                            key={i} 
                            className={`flex-1 bg-cyan-400 transition-all duration-300`} 
                            style={{ 
                                height: `${Math.random() * (timeLeft === 0 ? 100 : 40)}%`,
                                animationName: 'pulse',
                                animationDuration: timeLeft === 0 ? '0.5s' : '2s',
                                animationIterationCount: 'infinite',
                                animationDelay: `${i * 0.1}s`
                            }}
                        />
                    ))}
                </div>
              </>
            ) : (
              <div className="text-center">
                <p className="text-gray-600 animate-pulse-slow">AWAITING MOMENTUM SHIFT...</p>
                <p className="text-[10px] text-gray-700 mt-2">SYSTEM SCANNING EKANA STADIUM...</p>
              </div>
            )}
          </div>
          <button 
            onClick={triggerRoar}
            className="mt-6 bg-amber-500 text-black font-black p-4 uppercase tracking-[0.2em] hover:bg-white transition-colors border border-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.3)] active:scale-95"
          >
            Manual Override
          </button>
        </section>
      </main>
    </div>
  );
}

