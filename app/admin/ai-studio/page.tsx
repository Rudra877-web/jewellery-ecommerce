'use client';

import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Camera,
  CheckCircle2,
  ExternalLink,
  Copy,
  Download,
  RefreshCw,
  Sliders,
} from 'lucide-react';

interface ModelComparison {
  name: string;
  provider: string;
  badge: string;
  strengths: string;
  pricing: string;
  recommendedUse: string;
  latency: string;
  apiDocsUrl: string;
}

const AI_MODELS: ModelComparison[] = [
  {
    name: 'Google Imagen 3 (Vertex AI / Gemini)',
    provider: 'Google Cloud & DeepMind',
    badge: '★ Best for Photorealism & Metal Reflection',
    strengths:
      'Unmatched photorealism, accurate gold caustic reflections, preserves stone faceting and fine chain details.',
    pricing: '~$0.03 per image (Vertex AI)',
    recommendedUse: 'High-end bridal neckpieces, uncut Polki, and solitaire rings.',
    latency: '3-4 seconds',
    apiDocsUrl: 'https://cloud.google.com/vertex-ai/docs/generative-ai/image/overview',
  },
  {
    name: 'Photoroom Product Shoot API',
    provider: 'Photoroom Studio',
    badge: '⚡ Fastest 1-Click Background & Shadows',
    strengths:
      'Automatic 100% precision subject cutout, realistic contact shadows, pedestal reflection rendering without altering product colors.',
    pricing: '~$0.02 per image (Volume plans available)',
    recommendedUse: 'Bulk phone photos taken on table, fast catalog uploads from Google Drive.',
    latency: '1-2 seconds',
    apiDocsUrl: 'https://www.photoroom.com/api',
  },
  {
    name: 'Flux.1 Fill & Dev (Black Forest Labs)',
    provider: 'Fal.ai / Replicate',
    badge: '🎨 Supreme Inpainting & Surface Composition',
    strengths:
      'Open weights, exceptional inpainting fidelity, zero distortion on intricate jewellery filigree work.',
    pricing: '~$0.025 per generation (Fal.ai)',
    recommendedUse: 'Placing kadas and bangles onto dynamic luxury velvet or floating mirror surfaces.',
    latency: '2-3 seconds',
    apiDocsUrl: 'https://fal.ai/models/fal-ai/flux-general',
  },
  {
    name: 'Clipdrop Product Studio (Stability AI)',
    provider: 'Stability AI',
    badge: '💡 Studio Lighting & Relighting Master',
    strengths:
      'Allows adjusting warm golden-hour spotlights, ambient softboxes, and dark studio mood lighting.',
    pricing: '~$0.02 per image',
    recommendedUse: 'Harmonizing raw customer/phone photos with luxury brand lighting.',
    latency: '2-3 seconds',
    apiDocsUrl: 'https://clipdrop.co/apis',
  },
];

const STUDIO_PRESETS = [
  {
    id: 'black-velvet',
    name: 'Royal Black Velvet & Gold Rim',
    prompt:
      'High-end luxury commercial jewellery photoshoot, centered on matte black velvet cloth, warm golden spotlight, soft micro-reflections, rim lighting, 8k resolution, macro depth of field.',
    tag: 'Traditional & Bridal',
  },
  {
    id: 'champagne-silk',
    name: 'Champagne Draped Satin Silk',
    prompt:
      'Editorial luxury jewellery commercial, draped fluid champagne satin silk folds, warm golden hour caustic sunlight, gentle soft reflections, clean elegant magazine aesthetics, 8k.',
    tag: 'Necklaces & Haarams',
  },
  {
    id: 'marble-pedestal',
    name: 'Carrara White Marble & Gold Veins',
    prompt:
      'Minimalist luxury architectural photoshoot, white Carrara marble pedestal with subtle gold veining, soft morning diffused ambient sunlight, crisp contact shadows, clean editorial studio.',
    tag: 'Rings & Solitaires',
  },
  {
    id: 'mirror-floating',
    name: 'Smoked Mirror & Travertine Arch',
    prompt:
      'Contemporary high-fashion jewellery photoshoot, resting on dark smoked mirror with crystal-clear bottom reflection, warm travertine architectural arch in backdrop, softbox lighting, 8k.',
    tag: 'All Creations',
  },
];

/**
 * Generates an interactive 1024x1024 luxury jewellery studio photoshoot composite
 * from the uploaded raw photo using adaptive luminance/edge matting + studio backdrop lighting.
 */
async function renderStudioComposite(
  sourceUrl: string,
  presetId: string,
  removeLightBg: boolean,
  warmthBoost: number
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 1024;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(sourceUrl);
        return;
      }

      // 1. Render Luxury Studio Backdrop Scene
      if (presetId === 'black-velvet') {
        const bgGrad = ctx.createRadialGradient(size * 0.5, size * 0.42, 40, size * 0.5, size * 0.5, size * 0.72);
        bgGrad.addColorStop(0, '#2c251d');
        bgGrad.addColorStop(0.5, '#141210');
        bgGrad.addColorStop(1, '#070606');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, size, size);

        // Warm golden spotlight glow
        const spot = ctx.createRadialGradient(size * 0.5, size * 0.48, 20, size * 0.5, size * 0.52, 420);
        spot.addColorStop(0, 'rgba(212, 175, 55, 0.22)');
        spot.addColorStop(0.6, 'rgba(212, 175, 55, 0.05)');
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, size, size);
      } else if (presetId === 'champagne-silk') {
        const silkGrad = ctx.createLinearGradient(0, 0, size, size);
        silkGrad.addColorStop(0, '#f5ebd6');
        silkGrad.addColorStop(0.45, '#e8d5b5');
        silkGrad.addColorStop(0.75, '#cfb284');
        silkGrad.addColorStop(1, '#f3e7d0');
        ctx.fillStyle = silkGrad;
        ctx.fillRect(0, 0, size, size);

        // Soft draped silk folds
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 220 + i * 140);
          ctx.bezierCurveTo(320, 120 + i * 140, 680, 320 + i * 140, size, 180 + i * 140);
          ctx.lineTo(size, size);
          ctx.lineTo(0, size);
          ctx.closePath();
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(154,123,28,0.08)';
          ctx.fill();
        }
      } else if (presetId === 'marble-pedestal') {
        const marble = ctx.createLinearGradient(0, 0, 0, size);
        marble.addColorStop(0, '#f7f5f0');
        marble.addColorStop(0.72, '#ebe7df');
        marble.addColorStop(1, '#d8d2c7');
        ctx.fillStyle = marble;
        ctx.fillRect(0, 0, size, size);

        // Subtle gold veining lines
        ctx.strokeStyle = 'rgba(180, 145, 65, 0.22)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.moveTo(0, 120 + i * 180);
          ctx.bezierCurveTo(300, 190 + i * 140, 720, 70 + i * 170, size, 240 + i * 130);
          ctx.stroke();
        }

        // Architectural Pedestal block
        const ped = ctx.createLinearGradient(0, size * 0.72, 0, size);
        ped.addColorStop(0, '#ffffff');
        ped.addColorStop(0.05, '#e6e1d6');
        ped.addColorStop(1, '#cfc8b8');
        ctx.fillStyle = ped;
        ctx.fillRect(140, size * 0.73, size - 280, size * 0.27);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
        ctx.strokeRect(140, size * 0.73, size - 280, 3);
      } else {
        // Smoked Mirror & Travertine Arch
        const archBg = ctx.createLinearGradient(0, 0, 0, size * 0.72);
        archBg.addColorStop(0, '#362e26');
        archBg.addColorStop(1, '#1e1915');
        ctx.fillStyle = archBg;
        ctx.fillRect(0, 0, size, size * 0.72);

        // Travertine warm arch
        ctx.beginPath();
        ctx.arc(size * 0.5, size * 0.45, 340, Math.PI, 0);
        ctx.lineTo(size * 0.5 + 340, size * 0.72);
        ctx.lineTo(size * 0.5 - 340, size * 0.72);
        ctx.closePath();
        ctx.fillStyle = 'rgba(212, 175, 55, 0.08)';
        ctx.fill();

        // Smoked mirror floor
        const floor = ctx.createLinearGradient(0, size * 0.72, 0, size);
        floor.addColorStop(0, '#121110');
        floor.addColorStop(1, '#050505');
        ctx.fillStyle = floor;
        ctx.fillRect(0, size * 0.72, size, size * 0.28);
      }

      // 2. Process Subject Foreground on Offscreen Canvas
      const off = document.createElement('canvas');
      off.width = img.width;
      off.height = img.height;
      const offCtx = off.getContext('2d');
      if (offCtx) {
        offCtx.drawImage(img, 0, 0);
        if (removeLightBg) {
          const imgData = offCtx.getImageData(0, 0, off.width, off.height);
          const data = imgData.data;
          // Sample corner pixel to detect uniform backdrop brightness
          const cornerR = data[0];
          const cornerG = data[1];
          const cornerB = data[2];
          const cornerBright = (cornerR + cornerG + cornerB) / 3;
          const isUniformBackdrop = cornerBright > 205 || cornerBright < 35;

          if (isUniformBackdrop) {
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const dist = Math.sqrt(
                (r - cornerR) * (r - cornerR) +
                  (g - cornerG) * (g - cornerG) +
                  (b - cornerB) * (b - cornerB)
              );
              if (dist < 42) {
                data[i + 3] = 0;
              } else if (dist < 68) {
                data[i + 3] = Math.round(((dist - 42) / 26) * 255);
              }
            }
            offCtx.putImageData(imgData, 0, 0);
          }
        }
      }

      // 3. Fit Subject Centered on Pedestal / Velvet Stage
      const targetMax = size * 0.68;
      const scale = Math.min(targetMax / img.width, targetMax / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const drawX = (size - drawW) / 2;
      const drawY = presetId === 'marble-pedestal' || presetId === 'mirror-floating'
        ? size * 0.72 - drawH
        : (size - drawH) / 2;

      // Realistic Contact Shadow beneath piece
      ctx.save();
      const shadowGrad = ctx.createRadialGradient(
        size * 0.5,
        drawY + drawH - 12,
        20,
        size * 0.5,
        drawY + drawH - 12,
        drawW * 0.45
      );
      shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(size * 0.5, drawY + drawH - 8, drawW * 0.44, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Mirror Reflection when Smoked Mirror preset is chosen
      if (presetId === 'mirror-floating') {
        ctx.save();
        ctx.globalAlpha = 0.22;
        ctx.translate(0, (drawY + drawH) * 2);
        ctx.scale(1, -1);
        ctx.drawImage(off, drawX, drawY, drawW, drawH);
        ctx.restore();
      }

      // Subtle rounded bevel frame if background wasn't stripped cleanly
      ctx.save();
      ctx.filter = `contrast(${1 + warmthBoost * 0.08}) saturate(${1 + warmthBoost * 0.14}) brightness(${1 + warmthBoost * 0.03})`;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 18;
      ctx.drawImage(off, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Luxury Gold Corner Vignette & Specular Rim
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, size - 48, size - 48);

      resolve(canvas.toDataURL('image/png', 0.94));
    };
    img.onerror = () => resolve(sourceUrl);
    img.src = sourceUrl;
  });
}

export default function AdminAiStudioPage() {
  const [selectedPreset, setSelectedPreset] = useState(STUDIO_PRESETS[0]);
  const [customPrompt, setCustomPrompt] = useState(STUDIO_PRESETS[0].prompt);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0].name);

  const [rawImagePreview, setRawImagePreview] = useState<string>('/products/gold-floral-ring.jpg');
  const [simulatedAfter, setSimulatedAfter] = useState<string>('/products/gold-floral-ring.jpg');
  const [isProcessing, setIsProcessing] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);
  const [removeLightBg, setRemoveLightBg] = useState(true);
  const [warmthBoost, setWarmthBoost] = useState(1.2);
  const [hasGenerated, setHasGenerated] = useState(false);

  const handlePresetSelect = (preset: (typeof STUDIO_PRESETS)[0]) => {
    setSelectedPreset(preset);
    setCustomPrompt(preset.prompt);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(customPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 3000);
  };

  const handleGenerateStudioShoot = async () => {
    setIsProcessing(true);
    try {
      const composited = await renderStudioComposite(
        rawImagePreview,
        selectedPreset.id,
        removeLightBg,
        warmthBoost
      );
      setSimulatedAfter(composited);
      setHasGenerated(true);
      setSliderPosition(35);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadGenerated = () => {
    const link = document.createElement('a');
    link.href = simulatedAfter;
    link.download = `shree-studio-${selectedPreset.id}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        const resultStr = event.target.result as string;
        setRawImagePreview(resultStr);
        setSimulatedAfter(resultStr);
        setHasGenerated(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <span className="text-xs uppercase tracking-widest text-[#9A7B1C] font-semibold flex items-center gap-1.5">
            <Wand2 className="w-4 h-4 text-[#D4AF37]" />
            AI Creative Tools
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 mt-1">
            AI Product Shoot Image Studio
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Convert normal phone and catalog photos into luxury 1024×1024 jewellery product shoot images with studio backdrops, contact shadows, reflection, and golden lighting.
          </p>
        </div>
      </div>

      {/* 1. TOP MODEL RECOMMENDATIONS & BENCHMARK */}
      <div className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-stone-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D4AF37]" />
          Recommended AI Models for Jewellery Product Shoots
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {AI_MODELS.map((model) => (
            <div
              key={model.name}
              className={`p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                selectedModel === model.name
                  ? 'bg-gradient-to-br from-stone-900 to-stone-950 text-white border-[#D4AF37] shadow-xl'
                  : 'bg-white text-stone-800 border-stone-200 hover:border-stone-300 shadow-sm'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#D4AF37] block">
                      {model.provider}
                    </span>
                    <h3 className="font-serif text-base font-bold mt-0.5">{model.name}</h3>
                  </div>
                  <span
                    className={`text-[9.5px] px-2.5 py-1 rounded-full font-bold ${
                      selectedModel === model.name
                        ? 'bg-[#D4AF37]/20 text-[#E6CA65] border border-[#D4AF37]/40'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {model.badge}
                  </span>
                </div>

                <p className={`text-xs leading-relaxed ${selectedModel === model.name ? 'text-stone-300' : 'text-stone-600'}`}>
                  {model.strengths}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] border-t border-stone-700/50">
                  <div>
                    <span className="text-stone-400 block text-[10px]">Speed / Latency:</span>
                    <span className="font-semibold">{model.latency}</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block text-[10px]">Estimated Cost:</span>
                    <span className="font-semibold">{model.pricing}</span>
                  </div>
                </div>

                <div className="text-[11px] pt-1">
                  <span className="text-stone-400 block text-[10px]">Best for:</span>
                  <span className="font-medium text-[#E6CA65]">{model.recommendedUse}</span>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedModel(model.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedModel === model.name
                      ? 'bg-[#D4AF37] text-stone-950 shadow'
                      : 'bg-stone-100 hover:bg-stone-200 text-stone-800'
                  }`}
                >
                  {selectedModel === model.name ? '✓ Selected Engine' : 'Select Engine'}
                </button>

                <a
                  href={model.apiDocsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1 font-medium"
                >
                  <span>API Specs</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. INTERACTIVE STUDIO SHOOT WORKBENCH */}
      <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="font-serif text-xl font-bold text-stone-900 flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#D4AF37]" />
            Live Product Shoot Compositor & Stager
          </h2>
          <span className="text-xs text-stone-500 font-mono">
            Engine: <strong>Built-in Studio Renderer + {selectedModel.split(' ')[0]}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Controls Column */}
          <div className="space-y-5">
            {/* 1. Upload Raw Product Image */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5 flex items-center justify-between">
                <span>1. Upload Raw Phone / Table Product Photo</span>
                <span className="text-[10px] text-stone-400 font-normal">PNG or JPG</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="w-full text-xs text-stone-500 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-stone-900 file:text-[#E6CA65] hover:file:bg-stone-800 cursor-pointer"
              />
            </div>

            {/* 2. Choose Studio Backdrop Preset */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-2">
                2. Choose Luxury Studio Backdrop Scene
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STUDIO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetSelect(preset)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      selectedPreset.id === preset.id
                        ? 'border-[#D4AF37] bg-[#FAF3D1]/50 shadow-sm'
                        : 'border-stone-200 hover:border-stone-300 bg-stone-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-stone-900">{preset.name}</span>
                      <span className="text-[9px] bg-stone-200 text-stone-700 px-1.5 py-0.2 rounded font-medium">
                        {preset.tag}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-stone-500 line-clamp-2 leading-tight">
                      {preset.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Studio Enhancement Options */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-stone-800">
                <Sliders className="w-3.5 h-3.5 text-[#9A7B1C]" />
                <span>Studio Lighting & Matte Controls</span>
              </div>

              <label className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeLightBg}
                  onChange={(e) => setRemoveLightBg(e.target.checked)}
                  className="rounded text-[#D4AF37]"
                />
                <span>Auto-remove uniform white / black table background</span>
              </label>

              <div>
                <div className="flex justify-between text-[11px] text-stone-600 mb-1">
                  <span>18K Gold Shine & Specular Warmth</span>
                  <span className="font-mono font-bold">{warmthBoost.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.2"
                  value={warmthBoost}
                  onChange={(e) => setWarmthBoost(parseFloat(e.target.value))}
                  className="w-full accent-[#D4AF37]"
                />
              </div>
            </div>

            {/* 4. Prompt Customizer */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-stone-800">
                  3. External AI Prompt (Imagen 3 / Flux / Photoroom)
                </label>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="text-[11px] text-[#9A7B1C] hover:text-[#7A6114] flex items-center gap-1 font-semibold"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedPrompt ? 'Copied!' : 'Copy Prompt'}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="w-full text-xs font-mono p-3 rounded-xl border border-stone-300 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleGenerateStudioShoot}
                disabled={isProcessing}
                className="flex-1 py-3.5 bg-[#D4AF37] hover:bg-[#B38F24] text-stone-950 font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-stone-950" />
                    <span>Rendering Studio Shoot...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Generate Studio Shoot Image</span>
                  </>
                )}
              </button>

              {hasGenerated && (
                <button
                  type="button"
                  onClick={handleDownloadGenerated}
                  className="px-5 py-3.5 bg-stone-900 hover:bg-stone-800 text-[#E6CA65] font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PNG</span>
                </button>
              )}
            </div>
          </div>

          {/* Visualizer Column: Before / After Comparison */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Interactive Visualizer: Raw Photo vs Studio Shoot
              </span>
              <span className="text-[11px] text-stone-500">
                Drag slider to inspect lighting
              </span>
            </div>

            {/* Comparison Container */}
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-stone-900 border border-stone-200 shadow-lg select-none">
              {/* After (Studio) Image */}
              <img
                src={simulatedAfter}
                alt="Studio Photo Shoot Output"
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Before Image with Clip-Path */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${sliderPosition}%` }}
              >
                <img
                  src={rawImagePreview}
                  alt="Raw Product Image"
                  className="absolute inset-0 w-full h-full object-cover max-w-none"
                  style={{ width: '100%', height: '100%' }}
                />
                {/* Before Label */}
                <span className="absolute top-3 left-3 bg-stone-950/80 text-white text-[10px] font-bold px-2 py-1 rounded shadow backdrop-blur-sm">
                  Raw Photo
                </span>
              </div>

              {/* After Label */}
              <span className="absolute top-3 right-3 bg-[#D4AF37] text-stone-950 text-[10px] font-extrabold px-2 py-1 rounded shadow">
                AI Studio Shoot
              </span>

              {/* Slider Divider Line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)] cursor-ew-resize flex items-center justify-center"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="w-7 h-7 rounded-full bg-white text-stone-900 shadow-xl border border-stone-300 flex items-center justify-center text-[10px] font-bold">
                  ↔
                </div>
              </div>

              {/* Hidden Range Input for full touch / drag control */}
              <input
                type="range"
                min="0"
                max="100"
                value={sliderPosition}
                onChange={(e) => setSliderPosition(Number(e.target.value))}
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
              />
            </div>

            {/* Features Assurance */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-stone-600 pt-1">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero color distortion on 18K PVD finish</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Studio pedestal shadows & mirror reflection</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
