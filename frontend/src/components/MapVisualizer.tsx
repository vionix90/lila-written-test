'use client';

import React, { useMemo } from 'react';
import DeckGL from '@deck.gl/react';
import { OrthographicView } from '@deck.gl/core';
import { ScatterplotLayer, BitmapLayer } from '@deck.gl/layers';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { MAP_CONFIG, worldToPixels } from '../lib/mapConfig';

export default function MapVisualizer({ mapId, data, currentTime, heatmapMode, showBots, showHumans }: any) {

  if (!mapId) return <div className="w-full h-full flex items-center justify-center text-slate-500">Select a match to visualize...</div>;

  const mapConfig = MAP_CONFIG[mapId as keyof typeof MAP_CONFIG];

  // Filter data based on time and toggles
  const visibleData = useMemo(() => {
    const filtered = data.filter((d: any) => {
      if (d.relative_time > currentTime) return false;
      if (!showBots && d.player_type === 'Bot') return false;
      if (!showHumans && d.player_type === 'Human') return false;
      return true;
    });
    return filtered;
  }, [data, currentTime, showBots, showHumans]);

  // Dynamically generate Heatmap data based on dropdown choice
  const heatmapData = useMemo(() => {
    if (heatmapMode === 'traffic') {
      return visibleData.filter((d: any) => ['Position', 'BotPosition'].includes(d.event));
    }
    if (heatmapMode === 'combat') {
      return visibleData.filter((d: any) => ['Kill', 'BotKill', 'Killed', 'BotKilled', 'KilledByStorm'].includes(d.event));
    }
    return [];
  }, [visibleData, heatmapMode]);

  const layers = [
    new BitmapLayer({
      id: 'minimap',
      bounds: [0, 1024, 1024, 0], // Left, Bottom, Right, Top
      image: mapConfig?.image,
    }),

    heatmapMode !== 'none' && new HeatmapLayer({
      id: 'heatmap',
      data: heatmapData,
      getPosition: (d: any) => worldToPixels(d.x, d.z, mapId),
      getWeight: 1,
      // Make Combat heatmap blobs larger since data points are fewer
      radiusPixels: heatmapMode === 'combat' ? 40 : 20, 
      intensity: 1,
    }),

    new ScatterplotLayer({
      id: 'events',
      data: visibleData,
      getPosition: (d: any) => worldToPixels(d.x, d.z, mapId),
      getFillColor: (d: any) => {
        // Environment
        if (d.event === 'KilledByStorm') return [168, 85, 247, 255]; // Purple 
        if (d.event === 'Loot') return [34, 197, 94, 255]; // Green
        
        // Human vs Human Combat
        if (d.event === 'Kill') return [255, 255, 255, 255]; // Pure White
        if (d.event === 'Killed') return [220, 38, 38, 255]; // Dark Red
        
        // Human vs Bot Combat
        if (d.event === 'BotKill') return [6, 182, 212, 255]; // Bright Cyan
        if (d.event === 'BotKilled') return [236, 72, 153, 255]; // Hot Pink
        
        // Paths
        return d.player_type === 'Human' ? [59, 130, 246, 200] : [234, 179, 8, 200]; // Blue, Yellow
      },
      getRadius: (d: any) => ['Position', 'BotPosition'].includes(d.event) ? 2 : 6,
      radiusMinPixels: 2,
      radiusMaxPixels: 10,
    })
  ];

  return (
    <DeckGL
      views={new OrthographicView({ id: 'ortho' })}
      initialViewState={{ target: [512, 512, 0], zoom: -0.5, minZoom: -2, maxZoom: 4 }}
      controller={true}
      layers={layers}
    />
  );
}