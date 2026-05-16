import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface HeatmapItem {
  city: string;
  current?: number;
  base: number;
  col: string;
}

interface IndiaMapProps {
  data: HeatmapItem[];
}

// Coordinate mapping for major Indian cities (hotspots) within the 500x600 viewbox
const cityHotspots = [
  { name: "Chennai", x: 235, y: 570, state: "TN" },
  { name: "Mumbai", x: 135, y: 430, state: "MH" },
  { name: "Delhi", x: 230, y: 190, state: "DL" },
  { name: "Bangalore", x: 170, y: 530, state: "KA" },
  { name: "Kolkata", x: 370, y: 270, state: "WB" },
  { name: "Lucknow", x: 280, y: 230, state: "UP" },
  { name: "Hyderabad", x: 235, y: 485, state: "TG" },
  { name: "Ahmedabad", x: 110, y: 340, state: "GJ" },
  { name: "Jaipur", x: 160, y: 240, state: "RJ" },
  { name: "Guwahati", x: 420, y: 240, state: "NE" },
  { name: "Patna", x: 320, y: 210, state: "BR" },
  { name: "Bhopal", x: 220, y: 340, state: "MP" },
];

const stateNodes = [
  { id: "TN", name: "Tamil Nadu", x: 235, y: 575 },
  { id: "KA", name: "Karnataka", x: 160, y: 515 },
  { id: "MH", name: "Maharashtra", x: 195, y: 435 },
  { id: "DL", name: "Delhi", x: 230, y: 195 },
  { id: "UP", name: "Uttar Pradesh", x: 300, y: 225 },
  { id: "WB", name: "West Bengal", x: 375, y: 240 },
  { id: "GJ", name: "Gujarat", x: 100, y: 340 },
  { id: "RJ", name: "Rajasthan", x: 145, y: 225 },
  { id: "KL", name: "Kerala", x: 185, y: 575 },
  { id: "TG", name: "Telangana", x: 250, y: 505 },
  { id: "AP", name: "Andhra Pradesh", x: 250, y: 505 },
];

const IndiaMap: React.FC<IndiaMapProps> = ({ data }) => {
  const [hovered, setHovered] = useState<{ name: string; energy: number; type: string } | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const getStateColor = (item?: HeatmapItem) => {
    if (!item) return "#1A1A1E";
    const energy = item.current || item.base;
    if (energy > 85) return "#f59e0b"; // Gold/HYPE
    if (energy > 70) return "#ea580c"; // Orange/SURGE
    if (energy > 50) return "#3b82f6"; // Blue/TENSION
    return "#374151"; // Gray/IDLE
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div 
      className="relative w-full h-[320px] flex items-center justify-center bg-[#050507] rounded-lg border border-[#1A1A1E] overflow-hidden group cursor-crosshair"
      onMouseMove={handleMouseMove}
    >
      {/* Tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="fixed z-50 pointer-events-none bg-[#0F0F12] border border-[#2A2A2E] p-2 rounded shadow-2xl backdrop-blur-md"
            style={{ left: mousePos.x + 15, top: mousePos.y - 45 }}
          >
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${hovered.energy > 80 ? 'bg-amber-400 animate-pulse' : 'bg-cyan-400'}`}></div>
              <p className="text-[10px] font-black uppercase tracking-widest">{hovered.name}</p>
            </div>
            <div className="flex justify-between items-end mt-1">
              <p className="text-[8px] text-gray-500 uppercase font-bold">{hovered.type}</p>
              <p className="text-sm font-mono text-cyan-400 ml-4">{Math.round(hovered.energy)}%</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Background Noise */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
      
      {/* National Energy Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1A1A1E_1px,transparent_1px)] [background-size:20px_20px] opacity-30"></div>

      <svg viewBox="0 0 500 600" className="w-full h-full max-h-[300px] drop-shadow-2xl">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="unsharp" />
            <feComposite operator="out" in="unsharp" in2="SourceGraphic" />
            <feComposite operator="in" in="unsharp" in2="SourceGraphic" />
          </filter>
        </defs>

        {/* State Paths - Higher Fidelity Geographical Outlines */}
        <g stroke="#2A2A2E" strokeWidth="0.5" fillOpacity="0.4">
          {/* Detailed State Outlines (Simplified for Performance but accurate) */}
          {/* JK & Ladakh block */}
          <path id="JK" d="M 220,10 L 250,5 L 280,25 L 290,55 L 260,85 L 230,95 L 205,85 L 180,60 L 180,20 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "Jammu, Kashmir & Ladakh", energy: 12, type: "FRIGID" })} onMouseLeave={() => setHovered(null)} />
          
          {/* HP */}
          <path id="HP" d="M 230,95 L 265,95 L 280,120 L 260,140 L 225,125 L 215,110 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "Himachal", energy: 24, type: "IDLE" })} onMouseLeave={() => setHovered(null)} />
          
          {/* PB */}
          <path id="PB" d="M 180,95 L 215,110 L 210,150 L 175,150 L 165,120 Z" 
            fill={getStateColor(data.find(d => d.city === "Punjab"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Punjab");
              setHovered({ name: "Punjab", energy: d ? (d.current || d.base) : 0, type: "AGRO-CORE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* UK */}
          <path id="UK" d="M 265,120 L 300,140 L 290,175 L 255,160 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "Uttarakhand", energy: 31, type: "IDLE" })} onMouseLeave={() => setHovered(null)} />

          {/* HR */}
          <path id="HR" d="M 210,150 L 245,160 L 235,195 L 205,190 Z" 
            fill={getStateColor(data.find(d => d.city === "Haryana"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Haryana");
              setHovered({ name: "Haryana", energy: d ? (d.current || d.base) : 0, type: "SATURATED" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* RJ */}
          <path id="RJ" d="M 165,120 L 205,190 L 190,285 L 120,290 L 80,240 L 100,160 Z" 
            fill={getStateColor(data.find(d => d.city === "Rajasthan"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Rajasthan");
              setHovered({ name: "Rajasthan", energy: d ? (d.current || d.base) : 0, type: "THERMAL SURGE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* GJ */}
          <path id="GJ" d="M 120,290 L 165,310 L 145,390 L 60,370 L 40,320 L 70,290 Z" 
            fill={getStateColor(data.find(d => d.city === "Gujarat"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Gujarat");
              setHovered({ name: "Gujarat", energy: d ? (d.current || d.base) : 0, type: "DYNAMIC" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* UP */}
          <path id="UP" d="M 245,160 L 305,185 L 370,185 L 350,265 L 235,270 L 235,195 Z" 
            fill={getStateColor(data.find(d => d.city === "Uttar Pradesh"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Uttar Pradesh");
              setHovered({ name: "Uttar Pradesh", energy: d ? (d.current || d.base) : 0, type: "CRITICAL MASS" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* MP */}
          <path id="MP" d="M 190,285 L 235,270 L 320,280 L 300,380 L 165,390 L 145,340 Z" 
            fill={getStateColor(data.find(d => d.city === "Madhya Pradesh"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Madhya Pradesh");
              setHovered({ name: "Madhya Pradesh", energy: d ? (d.current || d.base) : 0, type: "HEARTBEAT" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* MH */}
          <path id="MH" d="M 145,390 L 290,400 L 270,470 L 120,480 L 100,420 Z" 
            fill={getStateColor(data.find(d => d.city === "Maharashtra"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Maharashtra");
              setHovered({ name: "Maharashtra", energy: d ? (d.current || d.base) : 0, type: "INDUSTRIAL" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* KA */}
          <path id="KA" d="M 120,480 L 200,480 L 210,540 L 160,570 L 115,550 Z" 
            fill={getStateColor(data.find(d => d.city === "Karnataka"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Karnataka");
              setHovered({ name: "Karnataka", energy: d ? (d.current || d.base) : 0, type: "SILICON GRID" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* TN */}
          <path id="TN" d="M 210,540 L 260,540 L 245,610 L 195,610 L 210,540 Z" 
            fill={getStateColor(data.find(d => d.city === "Tamil Nadu"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Tamil Nadu");
              setHovered({ name: "Tamil Nadu", energy: d ? (d.current || d.base) : 0, type: "EPICENTER" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* AP & TG block */}
          <path id="AP_TG" d="M 200,480 L 290,470 L 320,530 L 280,560 L 210,540 Z" 
            fill={getStateColor(data.find(d => d.city === "Telangana"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Telangana");
              setHovered({ name: "Telangana & AP", energy: d ? (d.current || d.base) : 0, type: "HYBRID" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* WB */}
          <path id="WB" d="M 370,185 L 390,265 L 380,310 L 350,300 L 355,245 Z" 
            fill={getStateColor(data.find(d => d.city === "West Bengal"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "West Bengal");
              setHovered({ name: "West Bengal", energy: d ? (d.current || d.base) : 0, type: "FLOW STATE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* North East block */}
          <path id="NE" d="M 400,200 L 450,200 L 460,280 L 390,265 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "North-East", energy: 15, type: "IDLE" })} onMouseLeave={() => setHovered(null)} />
        </g>

        {/* Global Coastline Silhouette */}
        <motion.path 
          d="M 220,10 L 290,55 L 280,120 L 370,185 L 450,200 L 460,280 L 390,265 L 380,310 L 320,530 L 245,610 L 195,610 L 115,550 L 100,420 L 40,320 L 80,240 L 180,60 Z"
          fill="none" 
          stroke="#06b6d4" 
          strokeWidth="1.5"
          strokeOpacity="0.4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.5 }}
        />

        {/* Major City Hotspots */}
        {cityHotspots.map((city, i) => {
           const stateData = data.find(d => d.city === stateNodes.find(s => s.id === city.state)?.name) || data.find(d => d.city === city.name);
           const energy = stateData ? (stateData.current || stateData.base) : 0;
           const color = getStateColor(stateData);
           const isHot = energy > 80;

           return (
             <g key={city.name} 
                className="cursor-pointer"
                onMouseEnter={() => setHovered({ name: city.name, energy: energy + (Math.random() * 2), type: isHot ? "CRITICAL HUB" : "ACTIVE NODE" })}
                onMouseLeave={() => setHovered(null)}
             >
                <motion.circle 
                    cx={city.x} 
                    cy={city.y} 
                    r={isHot ? 5 : 2} 
                    fill={color}
                    initial={{ opacity: 0 }}
                    animate={{ 
                        opacity: [0.4, 1, 0.4],
                        scale: isHot ? [1, 1.4, 1] : 1
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                />
                {isHot && (
                    <motion.circle 
                        cx={city.x} 
                        cy={city.y} 
                        r={10} 
                        fill="transparent"
                        stroke={color}
                        strokeWidth="0.5"
                        animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                    />
                )}
             </g>
           );
        })}
      </svg>

      {/* Overlay HUD indicators */}
      <div className="absolute top-4 right-4 text-right">
        <p className="text-[8px] text-cyan-400/50 uppercase font-black tracking-[0.2em] leading-none">Sub-continent Intel</p>
        <p className="text-[10px] text-white font-mono opacity-80">{stateNodes.length} ACTIVE NODES</p>
      </div>

      <div className="absolute bottom-4 left-4 flex flex-col gap-2">
        <div className="flex gap-4 text-[7px] font-black text-gray-400 uppercase tracking-widest bg-black/40 p-2 rounded-sm border border-white/5 backdrop-blur-sm">
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-amber-500 rounded-full shadow-[0_0_4px_#f59e0b]"></span> HYPE</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-orange-600 rounded-full shadow-[0_0_4px_#ea580c]"></span> SURGE</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_4px_#3b82f6]"></span> TENSION</div>
        </div>
      </div>
    </div>
  );
};

export default IndiaMap;
