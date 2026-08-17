'use client';

import { useState, useEffect } from 'react';
import MapVisualizer from '../src/components/MapVisualizer';
import { Play, Pause } from 'lucide-react';

export default function Home() {
  const [metadata, setMetadata] = useState<any[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<any>(null);
  const [matchData, setMatchData] = useState<any[]>([]);

  const [selectedMap, setSelectedMap] = useState('All');
  const [selectedDate, setSelectedDate] = useState('All');

  const maps = ['All', ...Array.from(new Set(metadata.map(m => m.map_id)))];
  const dates = ['All', ...Array.from(new Set(metadata.map(m => m.date)))];

  const filteredMatches = metadata.filter(m => {
    const mapMatch = selectedMap === 'All' || m.map_id === selectedMap;
    const dateMatch = selectedDate === 'All' || m.date === selectedDate;
    return mapMatch && dateMatch;
  });

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // NEW: Playback speed state and options (0.2 to 2.0 with 0.6 increment)
  const [playbackSpeed, setPlaybackSpeed] = useState(0.8);
  const speedOptions = [0.2, 0.8, 1.4, 2.0];

  const [showBots, setShowBots] = useState(true);
  const [showHumans, setShowHumans] = useState(true);
  const [heatmapMode, setHeatmapMode] = useState('none');

  useEffect(() => {
    fetch('/data/metadata.json')
      .then(res => res.json())
      .then(data => {
        setMetadata(data);
        setSelectedMatch(data[0]);
      });
  }, []);

  useEffect(() => {
    if (filteredMatches.length > 0) {
      const isValid = selectedMatch && filteredMatches.some(m => m.match_id === selectedMatch.match_id);
      if (!isValid) setSelectedMatch(filteredMatches[0]);
    }
  }, [selectedMap, selectedDate, metadata]);

  useEffect(() => {
    if (!selectedMatch) return;
    fetch(`/data/matches/${selectedMatch.match_id}.json`)
      .then(res => res.json())
      .then(data => {
        setMatchData(data);
        setCurrentTime(0);
        setIsPlaying(false);
      });
  }, [selectedMatch]);

  // Playback Timer with dynamic speed
  useEffect(() => {
    let interval: any;
    if (isPlaying && selectedMatch) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          // Base time is 50ms real-time. Multiply by speed to get the jump amount.
          // e.g. at 0.2x speed, it only jumps 10ms per tick (very slow).
          const step = 50 * playbackSpeed;
          const nextTime = prev + step;

          if (nextTime >= selectedMatch.duration) {
            setIsPlaying(false);
            return selectedMatch.duration;
          }
          return nextTime;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedMatch, playbackSpeed]);

  // NEW: Smart Play/Pause toggle
  const togglePlay = () => {
    if (!isPlaying && currentTime >= (selectedMatch?.duration || 0)) {
      // If we are at the end of the match, reset to 0 before playing
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!metadata.length) return <div className="p-10 text-white">Loading data...</div>;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">

      {/* Sidebar */}
      <div className="w-80 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white mb-1">LILA BLACK</h1>
          <p className="text-xs text-slate-400">Level Designer Telemetry Tool</p>
        </div>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">

          {/* Map Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Filter by Map</label>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-sm" value={selectedMap} onChange={(e) => setSelectedMap(e.target.value)}>
              {maps.map(mapName => <option key={mapName} value={mapName}>{mapName}</option>)}
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Filter by Date</label>
            <select className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-sm" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}>
              {dates.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Match Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Match</label>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              value={selectedMatch?.match_id || ''}
              onChange={(e) => setSelectedMatch(metadata.find(m => m.match_id === e.target.value))}
            >
              {filteredMatches.map((m: any) => (
                <option key={m.match_id} value={m.match_id}>
                  {m.map_id} - {m.match_id.substring(0, 8)}... ({m.humans}H/{m.bots}B)
                </option>
              ))}
            </select>
            <p className="text-[10px] text-slate-500 mt-1">Showing {filteredMatches.length} matches</p>
          </div>

          {/* Toggles & Heatmaps */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Toggles</label>
            <div className="space-y-3 mb-5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={showHumans} onChange={e => setShowHumans(e.target.checked)} className="rounded bg-slate-800 border-slate-700" />
                <span className="text-sm flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Humans</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={showBots} onChange={e => setShowBots(e.target.checked)} className="rounded bg-slate-800 border-slate-700" />
                <span className="text-sm flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-500"></div> Bots</span>
              </label>
            </div>

            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Heatmap Overlay</label>
            <select 
              className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-sm text-amber-500 font-medium outline-none focus:ring-2 focus:ring-amber-500"
              value={heatmapMode}
              onChange={(e) => setHeatmapMode(e.target.value)}
            >
              <option value="none">Heatmap: OFF</option>
              <option value="traffic">Traffic (Movement Density)</option>
              <option value="combat">Combat (Kill/Death Zones)</option>
            </select>
          </div>

          {/* Legend */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Legend</label>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              {/* Paths & Environment */}
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div> Human Path</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-500"></div> Bot Path</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-500"></div> Looting</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-purple-500"></div> Storm Death</div>

              {/* Combat vs Humans */}
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-white border border-slate-400"></div> Killed Human</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-600"></div> Died to Human</div>

              {/* Combat vs Bots */}
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-cyan-500"></div> Killed Bot</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-pink-500"></div> Died to Bot</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Map Area */}
      <div className="flex-1 flex flex-col relative">
        <div className="flex-1 relative bg-black">
          <MapVisualizer
            mapId={selectedMatch?.map_id}
            data={matchData}
            currentTime={currentTime}
            heatmapMode={heatmapMode}
            showBots={showBots}
            showHumans={showHumans}
          />
        </div>

        {/* Playback Controls (Bottom Bar) */}
        <div className="h-20 bg-slate-900 border-t border-slate-800 px-6 flex items-center gap-4">
          <button
            onClick={togglePlay}
            className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center transition shrink-0"
          >
            {isPlaying ? <Pause size={20} className="text-white" fill="white" /> : <Play size={20} className="text-white ml-1" fill="white" />}
          </button>

          {/* Speed Selector */}
          <select
            className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded p-1 outline-none cursor-pointer"
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
          >
            {speedOptions.map(speed => (
              <option key={speed} value={speed}>{speed}x Speed</option>
            ))}
          </select>

          <div className="flex-1 flex items-center gap-4 ml-2">
            <span className="text-sm font-mono w-12 text-slate-400">{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={selectedMatch?.duration || 0}
              value={currentTime}
              onChange={(e) => {
                setCurrentTime(Number(e.target.value));
                setIsPlaying(false);
              }}
              className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <span className="text-sm font-mono w-12 text-slate-400">{formatTime(selectedMatch?.duration || 0)}</span>
          </div>
        </div>
      </div>

    </div>
  );
}