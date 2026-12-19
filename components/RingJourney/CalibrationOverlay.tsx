'use client';

import React from 'react';
import {
  JourneyMode,
  LAY,
  getBoxStoneTarget,
} from '@/lib/journey/geometry';
import {
  JourneyAssetManifest,
  REQUIRED_JOURNEY_FILENAMES,
} from '@/lib/journey/assets';

interface CalibrationOverlayProps {
  mode: JourneyMode;
  scale: number;
  offsetX: number;
  offsetY: number;
  pos: number;
  target: number;
  navOpacity: number;
  manifest: JourneyAssetManifest;
  onScrubPos: (nextPos: number) => void;
  onReleaseLive: () => void;
  isFrozen: boolean;
}

/**
 * Dev-only (`?calibrate=1`) visual anchor reticle overlay + missing `/public/journey/` checklist.
 */
export default function CalibrationOverlay({
  mode,
  scale,
  offsetX,
  offsetY,
  pos,
  target,
  navOpacity,
  manifest,
  onScrubPos,
  onReleaseLive,
  isFrozen,
}: CalibrationOverlayProps) {
  const layout = LAY[mode];
  const boxTarget = getBoxStoneTarget(layout);

  return (
    <>
      {/* Scaled Coordinate Crosshairs matching virtual frame space */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[65]"
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: layout.W,
            height: layout.H,
            transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
            transformOrigin: '0 0',
          }}
        >
          {/* Hero stone anchor crosshair */}
          <div
            style={{ left: layout.hero.x, top: layout.hero.y }}
            className="absolute"
          >
            <div className="w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-400 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
            <span className="absolute left-0 top-5 -translate-x-1/2 whitespace-nowrap rounded bg-black/85 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
              hero ({layout.hero.x}, {layout.hero.y}) w:{layout.hero.w}
            </span>
          </div>

          {/* Box stone anchor crosshair */}
          <div
            style={{ left: boxTarget.x, top: boxTarget.y }}
            className="absolute"
          >
            <div className="w-8 h-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            </div>
            <span className="absolute left-0 top-5 -translate-x-1/2 whitespace-nowrap rounded bg-black/85 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
              boxStone ({Math.round(boxTarget.x)}, {Math.round(boxTarget.y)}) w:
              {Math.round(boxTarget.w)}
            </span>
          </div>
        </div>
      </div>

      {/* HUD Inspector & Missing Asset Report */}
      <div className="fixed bottom-20 lg:bottom-4 left-3 sm:left-4 z-[70] max-w-[330px] sm:max-w-sm rounded-2xl border border-[#c9a45c]/50 bg-[#0a0a0a]/92 p-3.5 text-[11px] text-[#f1dcd0] shadow-2xl backdrop-blur-md pointer-events-auto">
        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#c9a45c]/25">
          <span className="font-mono font-semibold text-[#c9a45c]">
            CALIBRATE ({mode} • s={scale.toFixed(3)})
          </span>
          {isFrozen && (
            <button
              type="button"
              onClick={onReleaseLive}
              className="rounded-full bg-[#c9a45c] px-2 py-0.5 text-[10px] font-bold text-[#0a0a0a]"
            >
              Resume Live
            </button>
          )}
        </div>

        <div className="font-mono text-[10px] text-[#f1dcd0]/80 space-y-1 mb-2.5">
          <div>
            pos: <strong className="text-[#c9a45c]">{pos.toFixed(2)}</strong> • target:{' '}
            <strong>{target.toFixed(2)}</strong> • navOp: <strong>{navOpacity.toFixed(2)}</strong>
          </div>
          <input
            type="range"
            min={0}
            max={2}
            step={0.01}
            value={pos}
            onChange={(e) => onScrubPos(parseFloat(e.target.value))}
            aria-label="Scrub RingJourney position"
            className="w-full accent-[#c9a45c]"
          />
          <div className="flex flex-wrap gap-1 pt-0.5">
            {[0, 0.5, 1, 1.5, 2].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onScrubPos(preset)}
                className={`px-2 py-0.5 rounded border text-[10px] ${
                  Math.abs(pos - preset) < 0.03
                    ? 'border-[#c9a45c] bg-[#c9a45c] text-[#0a0a0a] font-bold'
                    : 'border-[#c9a45c]/30 text-[#f1dcd0] hover:border-[#c9a45c]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* /public/journey/ Asset Checklist */}
        <div className="border-t border-[#c9a45c]/20 pt-2">
          <div className="text-[10px] uppercase tracking-wider text-[#c9a45c] font-semibold mb-1">
            /public/journey/ ({7 - manifest.missing.length}/7 present)
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono text-[9.5px]">
            {REQUIRED_JOURNEY_FILENAMES.map((file) => {
              const ok = manifest.available[file];
              return (
                <div
                  key={file}
                  className={ok ? 'text-emerald-300' : 'text-amber-300/90'}
                >
                  {ok ? '✓' : '○'} {file}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
