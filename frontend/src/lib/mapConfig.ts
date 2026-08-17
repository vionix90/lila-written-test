export const MAP_CONFIG = {
  AmbroseValley: { scale: 900, originX: -370, originZ: -473, image: '/minimaps/AmbroseValley_Minimap.png' },
  GrandRift: { scale: 581, originX: -290, originZ: -290, image: '/minimaps/GrandRift_Minimap.png' },
  Lockdown: { scale: 1000, originX: -500, originZ: -500, image: '/minimaps/Lockdown_Minimap.jpg' }
};

export function worldToPixels(x: number, z: number, mapId: string): [number, number] {
  const config = MAP_CONFIG[mapId as keyof typeof MAP_CONFIG];
  if (!config) return [0, 0];

  const u = (x - config.originX) / config.scale;
  const v = (z - config.originZ) / config.scale;

  // Deck.gl OrthographicView is set to 1024x1024 to match the image size perfectly
  const pixelX = u * 1024;
  const pixelY = (1 - v) * 1024; 
  
  return [pixelX, pixelY];
}