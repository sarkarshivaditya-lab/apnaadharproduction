import { useMemo } from "react";

interface StateData {
  code: string;
  name: string;
  gapScore: number;
}

interface IndiaMapProps {
  stateData: StateData[];
  onStateHover?: (state: StateData | null) => void;
}

// Simplified India state paths (stylized for demonstration)
const STATE_PATHS: Record<string, string> = {
  // North
  JK: "M 80 20 L 120 20 L 130 40 L 110 50 L 80 45 Z",
  HP: "M 90 50 L 110 50 L 115 65 L 95 65 Z",
  PB: "M 95 65 L 115 65 L 120 80 L 100 80 Z",
  HR: "M 105 80 L 125 80 L 130 95 L 110 95 Z",
  DL: "M 115 85 L 120 85 L 120 90 L 115 90 Z",
  UP: "M 130 80 L 180 80 L 185 120 L 140 125 L 130 100 Z",
  UK: "M 115 65 L 130 65 L 130 80 L 120 75 Z",
  
  // Northeast
  AS: "M 220 90 L 260 85 L 265 105 L 225 110 Z",
  NL: "M 260 85 L 270 80 L 275 95 L 265 100 Z",
  MN: "M 265 95 L 275 95 L 275 105 L 265 105 Z",
  MZ: "M 260 105 L 270 105 L 270 120 L 260 120 Z",
  TR: "M 250 105 L 265 105 L 265 120 L 250 120 Z",
  ML: "M 240 95 L 255 95 L 255 110 L 240 110 Z",
  AR: "M 255 75 L 275 70 L 280 90 L 260 95 Z",
  SK: "M 235 85 L 250 80 L 255 95 L 240 95 Z",
  WB: "M 185 115 L 220 110 L 225 145 L 190 150 Z",
  
  // Central
  MP: "M 110 110 L 160 110 L 165 155 L 115 160 Z",
  CG: "M 145 150 L 180 145 L 185 180 L 150 185 Z",
  JH: "M 170 120 L 200 115 L 205 145 L 175 150 Z",
  
  // West
  RJ: "M 75 85 L 130 80 L 135 130 L 85 135 Z",
  GJ: "M 45 120 L 90 115 L 95 170 L 50 175 Z",
  
  // South
  MH: "M 90 160 L 140 155 L 145 210 L 95 215 Z",
  GA: "M 85 195 L 100 195 L 100 210 L 85 210 Z",
  KA: "M 100 210 L 145 205 L 150 260 L 105 265 Z",
  KL: "M 95 250 L 115 250 L 115 285 L 95 285 Z",
  TN: "M 115 250 L 155 245 L 160 285 L 120 290 Z",
  AP: "M 140 210 L 180 205 L 185 250 L 145 255 Z",
  TG: "M 135 180 L 165 175 L 170 210 L 140 215 Z",
  
  // East
  OD: "M 155 150 L 190 145 L 195 185 L 160 190 Z",
  BR: "M 155 95 L 190 90 L 195 130 L 160 135 Z",
};

export function IndiaMap({ stateData, onStateHover }: IndiaMapProps) {
  const stateMap = useMemo(() => {
    const map = new Map<string, StateData>();
    stateData.forEach(state => {
      map.set(state.code, state);
    });
    return map;
  }, [stateData]);

  const getStateColor = (gapScore: number): string => {
    if (gapScore >= 70) return "hsl(var(--destructive))";
    if (gapScore >= 50) return "hsl(var(--chart-5))";
    return "hsl(var(--chart-2))";
  };

  const getStateFill = (code: string): string => {
    const state = stateMap.get(code);
    if (!state) return "hsl(var(--muted))";
    return getStateColor(state.gapScore);
  };

  return (
    <div className="w-full">
      <svg
        viewBox="0 0 300 320"
        className="w-full h-auto"
        style={{ maxHeight: "450px" }}
      >
        {/* Render all states */}
        {Object.entries(STATE_PATHS).map(([code, path]) => {
          const state = stateMap.get(code);
          return (
            <g key={code}>
              <path
                d={path}
                fill={getStateFill(code)}
                stroke="hsl(var(--border))"
                strokeWidth="1"
                className="transition-all cursor-pointer hover:opacity-80"
                onMouseEnter={() => onStateHover?.(state || null)}
                onMouseLeave={() => onStateHover?.(null)}
              >
                <title>
                  {state ? `${state.name}: ${state.gapScore}` : code}
                </title>
              </path>
              {/* State code label */}
              <text
                x={getPathCenter(path).x}
                y={getPathCenter(path).y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="8"
                fill="white"
                fontWeight="bold"
                pointerEvents="none"
                className="select-none"
              >
                {code}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Helper to get approximate center of path for label placement
function getPathCenter(path: string): { x: number; y: number } {
  const coords = path.match(/\d+/g)?.map(Number) || [];
  if (coords.length < 2) return { x: 0, y: 0 };
  
  const xCoords = coords.filter((_, i) => i % 2 === 0);
  const yCoords = coords.filter((_, i) => i % 2 === 1);
  
  return {
    x: xCoords.reduce((a, b) => a + b, 0) / xCoords.length,
    y: yCoords.reduce((a, b) => a + b, 0) / yCoords.length,
  };
}
