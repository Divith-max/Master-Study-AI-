/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CloudRain, 
  Radio, 
  Headphones, 
  Waves, 
  Trees, 
  Coffee, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sparkles,
  Music2,
  Sliders,
  Check
} from 'lucide-react';
import { 
  ambientAudioService, 
  AmbientSoundType, 
  AMBIENT_SOUND_OPTIONS 
} from '../services/ambientAudioService';

interface AmbientSoundPlayerProps {
  compact?: boolean;
  className?: string;
}

export const AmbientSoundPlayer: React.FC<AmbientSoundPlayerProps> = ({
  compact = false,
  className = ''
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeSound, setActiveSound] = useState<AmbientSoundType>(() => {
    try {
      const saved = localStorage.getItem('masterstudy_ambient_sound');
      if (saved && AMBIENT_SOUND_OPTIONS.some(o => o.id === saved)) {
        return saved as AmbientSoundType;
      }
    } catch (e) {
      console.error(e);
    }
    return 'rain';
  });

  const [volume, setVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('masterstudy_ambient_volume');
      if (saved !== null) {
        return parseFloat(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return 0.5;
  });

  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [previousVolume, setPreviousVolume] = useState<number>(0.5);

  // Sync volume with audio engine
  useEffect(() => {
    ambientAudioService.setVolume(isMuted ? 0 : volume);
    try {
      localStorage.setItem('masterstudy_ambient_volume', volume.toString());
    } catch (e) {
      console.error(e);
    }
  }, [volume, isMuted]);

  // Persist active sound selection
  useEffect(() => {
    try {
      localStorage.setItem('masterstudy_ambient_sound', activeSound);
    } catch (e) {
      console.error(e);
    }
  }, [activeSound]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      ambientAudioService.stop();
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      ambientAudioService.stop();
      setIsPlaying(false);
    } else {
      ambientAudioService.play(activeSound);
      setIsPlaying(true);
    }
  };

  const handleSelectSound = (soundId: AmbientSoundType) => {
    setActiveSound(soundId);
    if (isPlaying) {
      ambientAudioService.play(soundId);
    }
  };

  const handleToggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(previousVolume > 0 ? previousVolume : 0.5);
    } else {
      setPreviousVolume(volume);
      setIsMuted(true);
    }
  };

  const getSoundIcon = (id: AmbientSoundType, classNameStr = "w-4 h-4") => {
    switch (id) {
      case 'rain':
        return <CloudRain className={classNameStr} />;
      case 'whitenoise':
        return <Radio className={classNameStr} />;
      case 'lofi':
        return <Headphones className={classNameStr} />;
      case 'ocean':
        return <Waves className={classNameStr} />;
      case 'forest':
        return <Trees className={classNameStr} />;
      case 'cafe':
        return <Coffee className={classNameStr} />;
      default:
        return <Music2 className={classNameStr} />;
    }
  };

  const currentOption = AMBIENT_SOUND_OPTIONS.find(s => s.id === activeSound) || AMBIENT_SOUND_OPTIONS[0];

  if (compact) {
    return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 shadow-xs ${className}`}>
        <button
          onClick={handleTogglePlay}
          id="focus-ambient-toggle-compact"
          className={`p-1.5 rounded-xl transition-all ${
            isPlaying 
              ? 'bg-indigo-600 text-white shadow-xs animate-pulse' 
              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'
          }`}
          title={isPlaying ? `Pause ${currentOption.label}` : `Play ${currentOption.label}`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        </button>

        {/* Sound Selection Menu */}
        <select
          value={activeSound}
          onChange={(e) => handleSelectSound(e.target.value as AmbientSoundType)}
          className="text-xs font-bold bg-transparent text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
        >
          {AMBIENT_SOUND_OPTIONS.map(opt => (
            <option key={opt.id} value={opt.id} className="dark:bg-slate-800 text-slate-900 dark:text-slate-100">
              {opt.label}
            </option>
          ))}
        </select>

        {/* Mute/Volume Icon */}
        <button
          onClick={handleToggleMute}
          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-500" />}
        </button>
      </div>
    );
  }

  return (
    <div className={`p-5 sm:p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/90 shadow-sm space-y-4 ${className}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Music2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Ambient Soundscape
            </h2>
          </div>
        </div>

        {/* Visual Sound Equalizer Waves */}
        <div className="flex items-center gap-1">
          {isPlaying && (
            <div className="flex items-end gap-0.5 h-4 px-2">
              <span className="w-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s] h-3" />
              <span className="w-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s] h-4" />
              <span className="w-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.45s] h-2" />
              <span className="w-1 bg-indigo-500 rounded-full animate-bounce h-3.5" />
            </div>
          )}
          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
            isPlaying 
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
              : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
          }`}>
            {isPlaying ? 'Playing' : 'Off'}
          </span>
        </div>
      </div>

      {/* Sound Selection Grid */}
      <div className="grid grid-cols-3 gap-2">
        {AMBIENT_SOUND_OPTIONS.map((sound) => {
          const isSelected = activeSound === sound.id;
          return (
            <button
              key={sound.id}
              onClick={() => handleSelectSound(sound.id)}
              id={`ambient-sound-${sound.id}`}
              className={`p-3 rounded-2xl flex flex-col items-center text-center gap-1.5 transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 shadow-xs scale-[1.02]'
                  : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={sound.description}
            >
              <div className={`p-2 rounded-xl transition-colors ${
                isSelected 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300'
              }`}>
                {getSoundIcon(sound.id, "w-4 h-4")}
              </div>
              <span className="text-[11px] font-bold tracking-tight">
                {sound.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sound Info & Controller Controls */}
      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Play/Pause Button and Description */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleTogglePlay}
            id="focus-ambient-toggle-main"
            className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white transition-all transform hover:scale-105 shadow-md shrink-0 cursor-pointer ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20'
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/25'
            }`}
            title={isPlaying ? 'Pause ambient audio' : `Play ${currentOption.label}`}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 truncate">
              <span>{currentOption.label}</span>
              {isPlaying && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />}
            </h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-400 truncate">
              {currentOption.description}
            </p>
          </div>
        </div>

        {/* Volume Controls */}
        <div className="flex items-center gap-2.5 w-full sm:w-44 shrink-0">
          <button
            onClick={handleToggleMute}
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors p-1"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-rose-500" />
            ) : (
              <Volume2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setVolume(val);
              if (isMuted && val > 0) setIsMuted(false);
            }}
            aria-label="Ambient sound volume"
            className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />

          <span className="text-[10px] font-mono font-bold text-slate-400 w-7 text-right">
            {isMuted ? '0%' : `${Math.round(volume * 100)}%`}
          </span>
        </div>

      </div>

    </div>
  );
};
