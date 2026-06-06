'use client'

import React, { useRef, useEffect, useState, useMemo } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

export default function FootballPitch3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  
  // Smooth rotation values
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [15, -15]), {
    stiffness: 50,
    damping: 20
  })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-20, 20]), {
    stiffness: 50,
    damping: 20
  })

  // Pre-generate particle positions to avoid impure function during render
  const particles = useMemo(() => {
    return [...Array(8)].map(() => ({
      initialX: 20 + Math.random() * 60,
      initialY: 30 + Math.random() * 40,
      animateY: 20 + Math.random() * 20,
      duration: 2 + Math.random(),
    }))
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height
      mouseX.set(x)
      mouseY.set(y)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [mouseX, mouseY])

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[300px] perspective-[1200px] my-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        className="relative w-full h-full preserve-3d"
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Pitch Base */}
        <div 
          className="absolute inset-0 rounded-lg overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #1a5f3c 0%, #143d2a 100%)',
            transform: 'rotateX(60deg) scale(0.9)',
            transformStyle: 'preserve-3d',
            boxShadow: '0 50px 100px rgba(0,0,0,0.5), 0 0 60px rgba(34,197,94,0.2)',
          }}
        >
          {/* Grass Texture Pattern */}
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `
                repeating-linear-gradient(
                  0deg,
                  transparent,
                  transparent 20px,
                  rgba(255,255,255,0.03) 20px,
                  rgba(255,255,255,0.03) 40px
                )
              `,
            }}
          />

          {/* Field Lines */}
          <svg 
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 100 60"
            preserveAspectRatio="none"
          >
            {/* Outer Border */}
            <rect 
              x="2" y="2" 
              width="96" height="56" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />
            
            {/* Center Line */}
            <line 
              x1="50" y1="2" 
              x2="50" y2="58" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />
            
            {/* Center Circle */}
            <circle 
              cx="50" cy="30" 
              r="8" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />
            
            {/* Center Spot */}
            <circle 
              cx="50" cy="30" 
              r="0.8" 
              fill="rgba(255,255,255,0.8)"
            />

            {/* Left Penalty Area */}
            <rect 
              x="2" y="18" 
              width="20" height="24" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />
            
            {/* Left Goal Area */}
            <rect 
              x="2" y="25" 
              width="8" height="10" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />

            {/* Right Penalty Area */}
            <rect 
              x="78" y="18" 
              width="20" height="24" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />
            
            {/* Right Goal Area */}
            <rect 
              x="90" y="25" 
              width="8" height="10" 
              fill="none" 
              stroke="rgba(255,255,255,0.6)" 
              strokeWidth="0.5"
            />

            {/* Penalty Spots */}
            <circle cx="14" cy="30" r="0.8" fill="rgba(255,255,255,0.8)" />
            <circle cx="86" cy="30" r="0.8" fill="rgba(255,255,255,0.8)" />

            {/* Corner Arcs */}
            <path d="M 2 8 Q 6 2 10 2" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="0.5" />
            <path d="M 90 2 Q 94 2 98 8" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="0.5" />
            <path d="M 2 52 Q 6 58 10 58" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="0.5" />
            <path d="M 90 58 Q 94 58 98 52" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="0.5" />
          </svg>

          {/* Goals */}
          <div 
            className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-16 border-2 border-white/60 bg-white/10"
            style={{ transform: 'translateZ(10px) translateY(-50%)' }}
          />
          <div 
            className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-16 border-2 border-white/60 bg-white/10"
            style={{ transform: 'translateZ(10px) translateY(-50%)' }}
          />
        </div>

        {/* Floating Particles Above Pitch */}
        {isHovered && (
          <>
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 rounded-full bg-accent/60"
                initial={{ 
                  x: `${20 + Math.random() * 60}%`, 
                  y: `${30 + Math.random() * 40}%`,
                  opacity: 0,
                  scale: 0
                }}
                animate={{ 
                  y: `${20 + Math.random() * 20}%`,
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0]
                }}
                transition={{ 
                  duration: 2 + Math.random(),
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: 'easeOut'
                }}
                style={{ 
                  transform: 'translateZ(30px)',
                  boxShadow: '0 0 10px rgba(34,197,94,0.8)'
                }}
              />
            ))}
          </>
        )}

        {/* Glow Effect */}
        <div 
          className="absolute inset-0 rounded-lg pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(34,197,94,0.1) 0%, transparent 70%)',
            transform: 'rotateX(60deg) scale(0.9) translateZ(-20px)',
          }}
        />
      </motion.div>

      {/* Reflection/Glow Below */}
      <div 
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-4/5 h-16 blur-xl rounded-full"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(34,197,94,0.3) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}
