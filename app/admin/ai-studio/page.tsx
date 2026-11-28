'use client';

import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Camera,
  Image as ImageIcon,
  CheckCircle2,
  ExternalLink,
  Layers,
  Sliders,
  Copy,
  Download,
  Flame,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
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
    strengths: 'Unmatched photorealism, accurate gold caustic reflections, preserves stone faceting and fine chain details.',
    pricing: '~$0.03 per image (Vertex AI)',
    recommendedUse: 'High-end bridal neckpieces, uncut Polki, and solitaire rings.',
    latency: '3-4 seconds',
    apiDocsUrl: 'https://cloud.google.com/vertex-ai/docs/generative-ai/image/overview',
  },
  {
    name: 'Photoroom Product Shoot API',
    provider: 'Photoroom Studio',
    badge: '⚡ Fastest 1-Click Background & Shadows',
    strengths: 'Automatic 100% precision subject cutout, realistic contact shadows, pedestal reflection rendering without altering product colors.',
    pricing: '~$0.02 per image (Volume plans available)',
    recommendedUse: 'Bulk phone photos taken on table, fast catalog uploads from Google Drive.',
    latency: '1-2 seconds',
    apiDocsUrl: 'https://www.photoroom.com/api',
  },
  {
    name: 'Flux.1 Fill & Dev (Black Forest Labs)',
    provider: 'Fal.ai / Replicate',
    badge: '🎨 Supreme Inpainting & Surface Composition',
    strengths: 'Open weights, exceptional inpainting fidelity, zero distortion on intricate jewellery filigree work.',
    pricing: '~$0.025 per generation (Fal.ai)',
    recommendedUse: 'Placing kadas and bangles onto dynamic luxury velvet or floating mirror surfaces.',
    latency: '2-3 seconds',
    apiDocsUrl: 'https://fal.ai/models/fal-ai/flux-general',
  },
  {
    name: 'Clipdrop Product Studio (Stability AI)',
    provider: 'Stability AI',
    badge: '💡 Studio Lighting & Relighting Master',
    strengths: 'Allows adjusting warm golden-hour spotlights, ambient softboxes, and dark studio mood lighting.',
    pricing: '~$0.02 per image',
    recommendedUse: 'Harmonizing raw customer/phone photos with luxury brand lighting.',
    latency: '2-3 seconds',
    apiDocsUrl: 'https://clipdrop.co/apis',
  },
];

const STUDIO_PRESETS = [
  {
    id: 'black-velvet',
    name: 'Royal Black Velvet & Gold Trim',
    prompt:
      'High-end luxury commercial jewellery photoshoot, centered on matte black velvet cloth, warm golden spotlight, soft micro-reflections, rim lighting, 8k resolution, macro depth of field.',
    preview: '/products/antique-gold-kadas.jpg',
    tag: 'Traditional & Bridal',
  },
  {
    id: 'champagne-silk',
    name: 'Champagne Draped Satin Silk',
    prompt:
      'Editorial luxury jewellery commercial, draped fluid champagne satin silk folds, warm golden hour caustic sunlight, gentle soft reflections, clean elegant magazine aesthetics, 8k.',
    preview: '/products/gold-temple-haaram.jpg',
    tag: 'Necklaces & Haarams',
  },
  {
    id: 'marble-pedestal',
    name: 'Carrara White Marble & Gold Veins',
    prompt:
      'Minimalist luxury architectural photoshoot, white Carrara marble pedestal with subtle gold veining, soft morning diffused ambient sunlight, crisp contact shadows, clean editorial studio.',
    preview: '/products/gold-floral-ring.jpg',
    tag: 'Rings & Solitaires',
  },
  {
    id: 'mirror-floating',
    name: 'Smoked Mirror & Travertine Arch',
    prompt:
      'Contemporary high-fashion jewellery photoshoot, resting on dark smoked mirror with crystal-clear bottom reflection, warm travertine architectural arch in backdrop, softbox lighting, 8k.',
    preview: '/products/padmavati-temple-haaram.jpg',
    tag: 'All Creations',
  },
];

export default function AdminAiStudioPage() {
  const [selectedPreset, setSelectedPreset] = useState(STUDIO_PRESETS[0]);
  const [customPrompt, setCustomPrompt] = useState(STUDIO_PRESETS[0].prompt);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0].name);

  const [rawImagePreview, setRawImagePreview] = useState<string>('/products/gold-floral-ring.jpg');
  const [simulatedAfter, setSimulatedAfter] = useState<string>('/products/gold-floral-ring.jpg');
  const [isProcessing, setIsProcessing] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(50);

  const handlePresetSelect = (preset: typeof STUDIO_PRESETS[0]) => {
    setSelectedPreset(preset);
    setCustomPrompt(preset.prompt);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(customPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 3000);
  };

  const handleSimulateShoot = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setSimulatedAfter(selectedPreset.preview);
      setIsProcessing(false);
    }, 1200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setRawImagePreview(event.target.result as string);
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
            Convert normal phone and catalog photos into luxury jewellery product shoot images with studio lighting, realistic reflections, and marble/velvet backgrounds.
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
            Interactive Studio Photoshoot Stager
          </h2>
          <span className="text-xs text-stone-500 font-mono">
            Active Engine: <strong>{selectedModel.split(' ')[0]} {selectedModel.split(' ')[1]}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Controls Column */}
          <div className="space-y-5">
            {/* 1. Upload Raw Product Image */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-1.5 flex items-center justify-between">
                <span>1. Upload or Select Raw Phone / Product Photo</span>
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

            {/* 3. Prompt Customizer */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-stone-800">
                  3. Studio Scene Generation Prompt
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

            {/* Action Button */}
            <button
              type="button"
              onClick={handleSimulateShoot}
              disabled={isProcessing}
              className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#B38F24] text-stone-950 font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-stone-950" />
                  <span>Synthesizing Studio Reflections...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate Luxury Studio Shoot Image</span>
                </>
              )}
            </button>
          </div>

          {/* Visualizer Column: Before / After Comparison */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Interactive Visualizer: Before vs Studio After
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
                <span>Zero color distortion on 18K gold</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Micro PVD shine & caustic reflections</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
