/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import confetti from 'canvas-confetti';
import { AchievementNotification, BadgeTier } from '../types';

// Web Audio synthesizer for pleasant reward chimes
export const playRewardSound = (type: 'achievement' | 'quiz_win' | 'streak_level' | 'pop' = 'achievement') => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    if (type === 'quiz_win' || type === 'achievement') {
      // Celestial triumphant chord progression: C5 -> E5 -> G5 -> C6
      const frequencies = [523.25, 659.25, 783.99, 1046.50];
      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.18, now + i * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.55);
      });
    } else if (type === 'streak_level') {
      // Warm rising arpeggio: G4 -> C5 -> E5 -> G5
      const frequencies = [392.00, 523.25, 659.25, 783.99];
      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);

        gain.gain.setValueAtTime(0, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.2, now + i * 0.07 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.65);
      });
    } else {
      // Soft gentle pop chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880.00, now + 0.15); // A5

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.28);
    }
  } catch (e) {
    // Gracefully handle browser autoplay policies
    console.debug('Audio cue skipped or not permitted by browser context', e);
  }
};

// Rich multi-stage celebratory confetti patterns
export const fireCelebrationConfetti = (mode: 'streak' | 'quiz_perfect' | 'quiz_high' | 'badge' | 'standard' = 'standard') => {
  try {
    if (mode === 'streak') {
      // Fire flame colors: Gold, Orange, Crimson, Amber
      const colors = ['#f59e0b', '#ef4444', '#f97316', '#fbbf24', '#e11d48'];
      
      // Side bursts
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors
      });

      // Center flare
      setTimeout(() => {
        confetti({
          particleCount: 80,
          spread: 100,
          origin: { y: 0.5 },
          colors
        });
      }, 250);
    } else if (mode === 'quiz_perfect') {
      // Royal gold & emerald champion shower
      const colors = ['#10b981', '#fbbf24', '#3b82f6', '#8b5cf6', '#ec4899'];
      const duration = 2.5 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.65 },
          colors
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.65 },
          colors
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    } else if (mode === 'quiz_high' || mode === 'badge') {
      // Emerald & cyan burst
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#f59e0b']
      });
    } else {
      // Standard joyful burst
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.65 }
      });
    }
  } catch (e) {
    console.debug('Confetti animation skipped', e);
  }
};

// Check for Streak Milestone recognition
export const getStreakMilestoneInfo = (days: number): { isMilestone: boolean; title: string; subtitle: string; xp: number } => {
  switch (days) {
    case 1:
      return { isMilestone: true, title: "1-Day Study Streak Started! 🔥", subtitle: "You logged in and took the first step in your learning journey.", xp: 50 };
    case 3:
      return { isMilestone: true, title: "3-Day Consistency Streak! ⚡", subtitle: "3 consecutive days of active study. Momentum is building!", xp: 100 };
    case 5:
      return { isMilestone: true, title: "5-Day Focus Streak! 🌟", subtitle: "5 days of continuous learning. Your brain is locking in concepts!", xp: 150 };
    case 7:
      return { isMilestone: true, title: "7-Day Week Warrior Milestone! 🏆", subtitle: "One whole uninterrupted week of daily practice. Exceptional dedication!", xp: 250 };
    case 10:
      return { isMilestone: true, title: "10-Day Power Learner! 🚀", subtitle: "Double digits! 10 straight days of mastering new topics.", xp: 350 };
    case 14:
      return { isMilestone: true, title: "14-Day Fortnight Champion! 💎", subtitle: "Two consecutive weeks of unbroken daily study.", xp: 500 };
    case 21:
      return { isMilestone: true, title: "21-Day Habit Formed! 🧠", subtitle: "Scientific research shows 21 days builds lifelong study habits!", xp: 750 };
    case 30:
      return { isMilestone: true, title: "30-Day Monthly Titan! 👑", subtitle: "A full month of non-stop academic discipline. Elite student status!", xp: 1200 };
    case 50:
      return { isMilestone: true, title: "50-Day Legendary Streak! 🌌", subtitle: "50 continuous days! Unstoppable exam preparation.", xp: 2000 };
    case 100:
      return { isMilestone: true, title: "100-Day Grandmaster Century! 🎖️", subtitle: "100 days of daily learning. Hall of Fame achievement!", xp: 5000 };
    default:
      if (days > 0 && days % 10 === 0) {
        return { isMilestone: true, title: `${days}-Day Continuous Streak! 🔥`, subtitle: `Incredible milestone: ${days} days of unbroken study!`, xp: days * 25 };
      }
      return { isMilestone: false, title: "", subtitle: "", xp: 0 };
  }
};
