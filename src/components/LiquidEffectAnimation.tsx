"use client"

import { useEffect, useRef } from "react"

interface LiquidEffectProps {
  className?: string;
}

export function LiquidEffectAnimation({ className }: LiquidEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const script = document.createElement("script")
    script.type = "module"
    
    script.textContent = `
      import LiquidBackground from 'https://cdn.jsdelivr.net/npm/threejs-components@0.0.22/build/backgrounds/liquid1.min.js';

      const canvas = document.getElementById('liquid-canvas-instance');
      if (canvas) {
        const app = LiquidBackground(canvas);

        // SOLUTION: Use a "Neutral" Grey Noise texture. 
        // We are NOT loading a picture of a thing. We are loading a map of "bumps".
        // This specific texture is just random noise, which allows the math to create random ripples.
        app.loadImage('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/water/Water_1_M_Normal.jpg');

        // 1. Physics Settings for "Clear Water"
        app.liquidPlane.material.metalness = 0.9; // High reflection creates the "shiny" water look
        app.liquidPlane.material.roughness = 0.1; // Low roughness makes it glossy
        app.liquidPlane.uniforms.displacementScale.value = 2; // Subtle wave height
        
        app.setRain(false);
        window.__liquidApp = app;
      }
    `

    document.body.appendChild(script)

    return () => {
      if (window.__liquidApp && window.__liquidApp.dispose) {
        window.__liquidApp.dispose()
      }
      document.body.removeChild(script)
    }
  }, [])

  return (
    <div
      // CRITICAL CHANGE: mix-blend-overlay
      // This makes the grey texture INVISIBLE.
      // It only renders the white highlights (peaks) and dark shadows (troughs) of the waves.
      // The result is a transparent glossy layer on top of your background.
      className={
        `absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden mix-blend-overlay z-20 ${className ?? ''}`
      }
    >
      <canvas 
        ref={canvasRef} 
        id="liquid-canvas-instance" 
        className="w-full h-full block opacity-70" 
      />
    </div>
  )
}

declare global {
  interface Window {
    __liquidApp?: any
  }
}