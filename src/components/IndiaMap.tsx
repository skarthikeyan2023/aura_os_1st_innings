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

const cityConnections = [
  ["Delhi", "Lucknow"],
  ["Delhi", "Jaipur"],
  ["Delhi", "Bhopal"],
  ["Lucknow", "Patna"],
  ["Patna", "Kolkata"],
  ["Kolkata", "Guwahati"],
  ["Bhopal", "Mumbai"],
  ["Bhopal", "Hyderabad"],
  ["Mumbai", "Ahmedabad"],
  ["Mumbai", "Bangalore"],
  ["Bangalore", "Chennai"],
  ["Bangalore", "Hyderabad"],
  ["Hyderabad", "Chennai"],
  ["Jaipur", "Ahmedabad"],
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
  { id: "BR", name: "Bihar", x: 325, y: 220 },
  { id: "OD", name: "Odisha", x: 315, y: 410 },
  { id: "CT", name: "Chhattisgarh", x: 340, y: 315 },
  { id: "JH", name: "Jharkhand", x: 355, y: 275 },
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
      
      {/* Dynamic Aura Background Grid */}
      <motion.div 
        className="absolute inset-0 bg-[radial-gradient(#1A1A1E_1px,transparent_1px)] [background-size:20px_20px]"
        animate={{ 
          opacity: [0.1, 0.3, 0.1],
          backgroundSize: ["20px 20px", "22px 22px", "20px 20px"]
        }}
        transition={{ 
          duration: 10, 
          repeat: Infinity, 
          ease: "easeInOut" 
        }}
      />

      {/* Floating Energy Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 100 + 50,
              height: Math.random() * 100 + 50,
              background: `radial-gradient(circle, ${i % 2 === 0 ? 'rgba(6, 182, 212, 0.05)' : 'rgba(245, 158, 11, 0.03)'} 0%, transparent 70%)`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              x: [0, Math.random() * 100 - 50, 0],
              y: [0, Math.random() * 100 - 50, 0],
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{
              duration: 15 + Math.random() * 10,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      <svg viewBox="0 0 500 600" className="w-full h-full max-h-[300px] drop-shadow-2xl">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="unsharp" />
            <feComposite operator="out" in="unsharp" in2="SourceGraphic" />
            <feComposite operator="in" in="unsharp" in2="SourceGraphic" />
          </filter>
        </defs>

        {/* State Paths - Higher Fidelity Geographical Outlines */}
        <g stroke="#2A2A2E" strokeWidth="0.4" fillOpacity="0.4">
          {/* Detailed State Outlines */}
          {/* JK & Ladakh */}
          <path id="JK" d="M 220,10 L 228,8 L 235,5 L 245,6 L 255,8 L 265,12 L 275,20 L 285,35 L 295,55 L 290,65 L 280,75 L 270,80 L 260,85 L 245,90 L 230,95 L 220,98 L 205,90 L 195,85 L 190,75 L 185,65 L 180,60 L 178,45 L 180,30 L 185,20 L 195,15 L 210,12 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "J&K & Ladakh", energy: 12, type: "FRIGID" })} onMouseLeave={() => setHovered(null)} />
          
          {/* HP */}
          <path id="HP" d="M 230,95 L 240,93 L 250,92 L 260,94 L 270,98 L 275,105 L 280,115 L 282,120 L 275,130 L 270,135 L 262,138 L 255,140 L 245,138 L 235,135 L 228,130 L 225,125 L 220,120 L 215,110 L 222,102 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "Himachal", energy: 24, type: "IDLE" })} onMouseLeave={() => setHovered(null)} />
          
          {/* PB */}
          <path id="PB" d="M 180,95 L 190,98 L 200,100 L 210,105 L 215,110 L 213,120 L 212,130 L 211,140 L 210,150 L 200,152 L 190,155 L 180,153 L 175,150 L 170,145 L 165,135 L 162,125 L 165,115 L 172,105 Z" 
            fill={getStateColor(data.find(d => d.city === "Punjab"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Punjab");
              setHovered({ name: "Punjab", energy: d ? (d.current || d.base) : 0, type: "AGRO-CORE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* UK */}
          <path id="UK" d="M 265,120 L 275,122 L 285,125 L 295,132 L 305,140 L 302,150 L 300,160 L 295,168 L 290,175 L 282,172 L 275,170 L 265,165 L 255,160 L 258,150 L 260,140 L 262,130 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "Uttarakhand", energy: 31, type: "IDLE" })} onMouseLeave={() => setHovered(null)} />

          {/* HR */}
          <path id="HR" d="M 210,150 L 218,152 L 225,155 L 235,158 L 245,160 L 245,168 L 245,175 L 240,185 L 235,195 L 228,198 L 220,200 L 212,195 L 205,190 L 205,180 L 205,170 L 207,160 Z" 
            fill={getStateColor(data.find(d => d.city === "Haryana"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Haryana");
              setHovered({ name: "Haryana", energy: d ? (d.current || d.base) : 0, type: "SATURATED" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* RJ */}
          <path id="RJ" d="M 165,120 L 175,135 L 185,150 L 195,160 L 205,170 L 205,180 L 205,190 L 200,200 L 195,210 L 192,225 L 190,240 L 192,255 L 195,265 L 190,275 L 185,285 L 165,292 L 150,295 L 135,293 L 120,290 L 105,285 L 95,275 L 85,260 L 80,240 L 85,220 L 90,200 L 95,180 L 100,160 L 112,145 L 125,135 L 145,125 Z" 
            fill={getStateColor(data.find(d => d.city === "Rajasthan"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Rajasthan");
              setHovered({ name: "Rajasthan", energy: d ? (d.current || d.base) : 0, type: "THERMAL SURGE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* GJ */}
          <path id="GJ" d="M 120,290 L 130,295 L 140,300 L 152,305 L 165,310 L 162,322 L 160,335 L 158,348 L 155,360 L 150,375 L 145,390 L 132,395 L 120,400 L 105,398 L 90,395 L 75,385 L 60,375 L 52,362 L 45,350 L 42,335 L 40,320 L 48,310 L 55,300 L 65,295 L 75,290 L 98,288 Z" 
            fill={getStateColor(data.find(d => d.city === "Gujarat"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Gujarat");
              setHovered({ name: "Gujarat", energy: d ? (d.current || d.base) : 0, type: "DYNAMIC" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* UP */}
          <path id="UP" d="M 245,160 L 255,162 L 265,165 L 285,175 L 305,185 L 320,182 L 335,180 L 352,182 L 370,185 L 368,198 L 365,210 L 358,225 L 350,240 L 350,252 L 350,265 L 325,270 L 300,275 L 280,275 L 260,275 L 235,270 L 235,255 L 235,240 L 240,225 L 245,210 L 245,195 L 245,185 L 245,175 Z" 
            fill={getStateColor(data.find(d => d.city === "Uttar Pradesh"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Uttar Pradesh");
              setHovered({ name: "Uttar Pradesh", energy: d ? (d.current || d.base) : 0, type: "CRITICAL MASS" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* Bihar */}
          <path id="Bihar" d="M 370,185 L 385,190 L 400,195 L 415,205 L 410,225 L 400,245 L 390,265 L 370,270 L 350,265 L 352,240 L 365,210 Z" 
            fill={getStateColor(data.find(d => d.city === "Bihar"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Bihar");
              setHovered({ name: "Bihar", energy: d ? (d.current || d.base) : 0, type: "EMERGING" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* Odisha */}
          <path id="Odisha" d="M 320,380 L 335,395 L 355,420 L 365,450 L 345,465 L 320,480 L 290,470 L 305,440 L 315,410 Z" 
            fill={getStateColor(data.find(d => d.city === "Odisha"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Odisha");
              setHovered({ name: "Odisha", energy: d ? (d.current || d.base) : 0, type: "MARITIME" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* Chhattisgarh */}
          <path id="CT" d="M 300,380 L 315,345 L 325,310 L 340,290 L 350,300 L 360,330 L 355,360 L 335,395 L 320,380 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "Chhattisgarh", energy: 42, type: "MINING HUB" })} onMouseLeave={() => setHovered(null)} />

          {/* MP */}
          <path id="MP" d="M 190,285 L 200,280 L 210,275 L 222,272 L 235,270 L 258,272 L 280,275 L 300,275 L 320,280 L 330,295 L 340,310 L 325,330 L 315,345 L 308,362 L 300,380 L 275,385 L 250,390 L 225,392 L 200,395 L 182,392 L 165,390 L 155,365 L 145,340 L 155,325 L 165,310 L 152,305 L 140,300 L 165,295 Z" 
            fill={getStateColor(data.find(d => d.city === "Madhya Pradesh"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Madhya Pradesh");
              setHovered({ name: "Madhya Pradesh", energy: d ? (d.current || d.base) : 0, type: "HEARTBEAT" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* MH */}
          <path id="MH" d="M 145,390 L 155,390 L 180,392 L 200,395 L 225,392 L 250,390 L 275,395 L 290,400 L 288,415 L 285,430 L 280,442 L 275,455 L 272,462 L 270,470 L 245,475 L 220,480 L 190,482 L 160,485 L 140,482 L 120,480 L 112,465 L 105,450 L 102,435 L 100,420 L 110,410 L 120,400 L 132,395 Z" 
            fill={getStateColor(data.find(d => d.city === "Maharashtra"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Maharashtra");
              setHovered({ name: "Maharashtra", energy: d ? (d.current || d.base) : 0, type: "INDUSTRIAL" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* Kerala */}
          <path id="KL" d="M 115,550 L 125,560 L 135,575 L 145,590 L 155,605 L 180,610 L 195,610 L 185,595 L 175,580 L 160,570 L 145,568 L 115,550 Z" 
            fill={getStateColor(data.find(d => d.city === "Kerala"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Kerala");
              setHovered({ name: "Kerala", energy: d ? (d.current || d.base) : 0, type: "TROPICAL" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* KA */}
          <path id="KA" d="M 120,480 L 135,482 L 150,485 L 165,485 L 180,485 L 190,482 L 200,480 L 202,495 L 205,510 L 208,525 L 210,540 L 202,550 L 195,560 L 188,565 L 180,570 L 170,570 L 160,570 L 148,568 L 135,565 L 125,560 L 115,550 L 112,535 L 110,520 L 112,510 L 115,500 L 118,490 Z" 
            fill={getStateColor(data.find(d => d.city === "Karnataka"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Karnataka");
              setHovered({ name: "Karnataka", energy: d ? (d.current || d.base) : 0, type: "SILICON GRID" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* TN */}
          <path id="TN" d="M 210,540 L 220,540 L 230,540 L 240,540 L 250,540 L 255,540 L 260,540 L 258,555 L 255,570 L 252,580 L 250,590 L 248,600 L 245,610 L 232,610 L 220,610 L 208,610 L 195,610 L 198,595 L 202,580 L 205,565 L 210,540 Z" 
            fill={getStateColor(data.find(d => d.city === "Tamil Nadu"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Tamil Nadu");
              setHovered({ name: "Tamil Nadu", energy: d ? (d.current || d.base) : 0, type: "EPICENTER" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* AP & TG */}
          <path id="AP_TG" d="M 200,480 L 220,478 L 240,475 L 265,472 L 290,470 L 298,480 L 305,490 L 312,510 L 320,530 L 315,540 L 310,550 L 295,555 L 280,560 L 265,558 L 250,555 L 230,550 L 210,540 L 208,525 L 205,510 L 202,495 Z" 
            fill={getStateColor(data.find(d => d.city === "Telangana"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Telangana");
              setHovered({ name: "Telangana & AP", energy: d ? (d.current || d.base) : 0, type: "HYBRID" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* Jharkhand */}
          <path id="JH" d="M 350,265 L 370,270 L 390,265 L 380,310 L 365,305 L 350,300 L 340,290 Z" 
            fill={getStateColor(data.find(d => d.city === "Jharkhand"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "Jharkhand");
              setHovered({ name: "Jharkhand", energy: d ? (d.current || d.base) : 0, type: "IDLE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* WB */}
          <path id="WB" d="M 370,185 L 378,192 L 385,200 L 388,215 L 390,230 L 392,245 L 390,255 L 390,265 L 388,278 L 385,290 L 382,300 L 380,310 L 372,308 L 365,305 L 358,302 L 350,300 L 350,282 L 350,265 L 352,255 L 355,245 L 360,228 L 365,210 L 368,198 Z" 
            fill={getStateColor(data.find(d => d.city === "West Bengal"))} 
            onMouseEnter={() => {
              const d = data.find(it => it.city === "West Bengal");
              setHovered({ name: "West Bengal", energy: d ? (d.current || d.base) : 0, type: "FLOW STATE" });
            }} 
            onMouseLeave={() => setHovered(null)} />

          {/* North East */}
          <path id="NE" d="M 400,200 L 410,198 L 420,195 L 435,198 L 450,200 L 458,215 L 465,230 L 462,255 L 460,280 L 445,282 L 430,285 L 410,275 L 390,265 L 388,248 L 385,230 L 388,220 L 390,210 L 395,205 Z" 
            fill="#15151A" onMouseEnter={() => setHovered({ name: "North-East", energy: 15, type: "IDLE" })} onMouseLeave={() => setHovered(null)} />
        </g>


        {/* Global Coastline Silhouette */}
        <motion.path 
          d="M 220,10 L 235,5 L 255,8 L 275,20 L 285,40 L 295,55 L 305,140 L 370,185 L 385,200 L 420,195 L 450,200 L 465,230 L 460,280 L 430,285 L 390,265 L 385,290 L 380,310 L 320,530 L 245,610 L 195,610 L 115,550 L 100,420 L 40,320 L 55,300 L 80,240 L 100,160 L 125,135 L 180,60 Z"
          fill="none" 
          stroke="#06b6d4" 
          strokeWidth="1.5"
          strokeOpacity="0.4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.5 }}
        />

        {/* Network Connectivity Lines */}
        <g stroke="#06b6d4" strokeWidth="0.3" strokeOpacity="0.2">
          {cityConnections.map(([from, to], i) => {
            const startNode = cityHotspots.find(h => h.name === from);
            const endNode = cityHotspots.find(h => h.name === to);
            if (!startNode || !endNode) return null;

            return (
              <motion.line
                key={`${from}-${to}`}
                x1={startNode.x}
                y1={startNode.y}
                x2={endNode.x}
                y2={endNode.y}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ 
                  pathLength: 1, 
                  opacity: [0.1, 0.3, 0.1],
                }}
                transition={{ 
                  duration: 3 + Math.random() * 2, 
                  repeat: Infinity,
                  delay: i * 0.1 
                }}
              />
            );
          })}
        </g>

        {/* Major City Hotspots */}
        {cityHotspots.map((city, i) => {
           const stateData = data.find(d => d.city === stateNodes.find(s => s.id === city.state)?.name) || data.find(d => d.city === city.name);
           const energy = stateData ? (stateData.current || stateData.base) : 0;
           const color = getStateColor(stateData);
           const isHot = energy > 70;
           const isHype = energy > 90;

           return (
             <g key={city.name} 
                className="cursor-pointer"
                onMouseEnter={() => setHovered({ 
                  name: city.name, 
                  energy: energy + (Math.random() * 2), 
                  type: isHype ? "HYPE EPICENTER" : (isHot ? "CRITICAL HUB" : "ACTIVE NODE") 
                })}
                onMouseLeave={() => setHovered(null)}
             >
                {/* Intense HYPE bloom layer */}
                {isHype && (
                  <motion.circle 
                      cx={city.x} 
                      cy={city.y} 
                      r={10} 
                      fill={color}
                      initial={{ opacity: 0 }}
                      animate={{ 
                          opacity: [0.1, 0.4, 0.1],
                          scale: [1, 2, 1],
                      }}
                      transition={{ 
                        duration: 1.2, 
                        repeat: Infinity, 
                        ease: "easeInOut" 
                      }}
                      style={{ filter: 'blur(8px)', mixBlendMode: 'screen' }}
                  />
                )}

                {/* Secondary bloom for Hype/Hot */}
                {(isHot || isHype) && (
                  <motion.circle 
                      cx={city.x} 
                      cy={city.y} 
                      r={isHype ? 6 : 4} 
                      fill={color}
                      initial={{ opacity: 0 }}
                      animate={{ 
                          opacity: [0.2, 0.5, 0.2],
                          scale: [1, 1.4, 1],
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity, 
                        ease: "linear",
                        delay: i * 0.1
                      }}
                      style={{ filter: 'blur(3px)' }}
                  />
                )}

                {/* Core Node with randomized breathing */}
                <motion.circle 
                    cx={city.x} 
                    cy={city.y} 
                    r={isHype ? 5 : (isHot ? 3 : 2)} 
                    fill={color}
                    initial={{ scale: 0 }}
                    animate={{ 
                        opacity: [0.6, 1, 0.6],
                        scale: [0.98, 1.05, 0.98],
                    }}
                    transition={{ 
                        duration: 3 + Math.random() * 2, // Randomized breathing frequency
                        repeat: Infinity, 
                        ease: "easeInOut",
                        delay: Math.random() * 2 // Randomized start
                    }}
                />
                
                {/* Kinetic Ripple Effect */}
                {(isHot || isHype) && (
                    <motion.circle 
                        cx={city.x} 
                        cy={city.y} 
                        r={isHype ? 12 : 8} 
                        fill="transparent"
                        stroke={color}
                        strokeWidth={isHype ? "1" : "0.5"}
                        animate={{ 
                          scale: [1, isHype ? 3.5 : 2.5], 
                          opacity: [0.8, 0] 
                        }}
                        transition={{ 
                            duration: isHype ? 1 : 2, 
                            repeat: Infinity,
                            ease: "easeOut",
                            delay: i * 0.1
                        }}
                    />
                )}

                {/* City Label */}
                <motion.text
                  x={city.x + (city.x > 250 ? 8 : -8)}
                  y={city.y + 4}
                  textAnchor={city.x > 250 ? "start" : "end"}
                  fill="white"
                  style={{ 
                    fontSize: '6px', 
                    fontFamily: 'monospace', 
                    fontWeight: 'bold',
                    letterSpacing: '0.05em',
                    pointerEvents: 'none',
                    textShadow: '0 0 2px black'
                  }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: isHype || isHot ? 0.9 : 0.4 }}
                >
                  {city.name.toUpperCase()}
                </motion.text>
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
