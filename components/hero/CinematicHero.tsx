'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { motion, useMotionValue, useTransform, useSpring, animate, useInView } from 'framer-motion'
import { useLanguage } from '@/context/LanguageContext'
import Link from 'next/link'
import FootballPitch3D from './FootballPitch3D'

// Particle system for ambient floating particles
interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  pulsePhase: number
}

// Interactive Canvas Background with Grid and Particles
const FuturisticBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const particlesRef = useRef<Particle[]>([])
  const animationRef = useRef<number>(0)

  // Initialize particles
  const initParticles = useCallback((width: number, height: number) => {
    const particles: Particle[] = []
    const particleCount = Math.min(25, Math.floor((width * height) / 40000))
    
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2,
        pulsePhase: Math.random() * Math.PI * 2,
      })
    }
    particlesRef.current = particles
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      ctx.scale(dpr, dpr)
      initParticles(window.innerWidth, window.innerHeight)
    }

    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Mouse tracking with smooth interpolation
    let targetMouseX = window.innerWidth / 2
    let targetMouseY = window.innerHeight / 2
    let currentMouseX = targetMouseX
    let currentMouseY = targetMouseY

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = e.clientX
      targetMouseY = e.clientY
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    // Animation loop
    let frameCount = 0
    const animate = () => {
      frameCount++
      // Render every 2nd frame for performance (30fps instead of 60fps)
      if (frameCount % 2 === 0) {
        // Smooth mouse interpolation
        currentMouseX += (targetMouseX - currentMouseX) * 0.08
        currentMouseY += (targetMouseY - currentMouseY) * 0.08
        mouseRef.current = { x: currentMouseX, y: currentMouseY }

        const width = window.innerWidth
        const height = window.innerHeight

        ctx.clearRect(0, 0, width, height)

        // Parallax offset based on mouse position
        const parallaxX = (currentMouseX - width / 2) * 0.03
        const parallaxY = (currentMouseY - height / 2) * 0.03

        // Draw perspective grid (football pitch aesthetic)
        ctx.save()
        ctx.translate(width / 2 + parallaxX, height / 2 + parallaxY)
        
        // Grid gradient
        const gridGradient = ctx.createLinearGradient(0, -height / 2, 0, height / 2)
        gridGradient.addColorStop(0, 'rgba(34, 197, 94, 0.15)')
        gridGradient.addColorStop(0.5, 'rgba(34, 197, 94, 0.05)')
        gridGradient.addColorStop(1, 'rgba(34, 197, 94, 0)')

        ctx.strokeStyle = gridGradient
        ctx.lineWidth = 1

        // Perspective grid lines
        const horizonY = -height * 0.3
        const groundY = height * 0.5
        
        // Vertical lines (perspective)
        for (let i = -10; i <= 10; i++) {
          ctx.beginPath()
          const x = i * 80
          const vanishingPointX = 0
          
          ctx.moveTo(x + vanishingPointX * 0.1, groundY)
          ctx.lineTo(vanishingPointX + x * 0.05, horizonY)
          ctx.stroke()
        }

        // Horizontal lines (perspective)
        for (let i = 0; i < 15; i++) {
          ctx.beginPath()
          const progress = i / 15
          const y = horizonY + (groundY - horizonY) * (1 - Math.pow(1 - progress, 2))
          const widthAtY = 800 * (1 - progress * 0.9)
          
          ctx.moveTo(-widthAtY / 2, y)
          ctx.lineTo(widthAtY / 2, y)
          ctx.stroke()
        }

        ctx.restore()

        // Update and draw particles
        particlesRef.current.forEach((particle) => {
          // Update position
          particle.x += particle.vx
          particle.y += particle.vy
          particle.pulsePhase += 0.02

          // Wrap around screen
          if (particle.x < 0) particle.x = width
          if (particle.x > width) particle.x = 0
          if (particle.y < 0) particle.y = height
          if (particle.y > height) particle.y = 0

          // Apply parallax
          const parallaxOffsetX = (currentMouseX - width / 2) * 0.02 * particle.radius
          const parallaxOffsetY = (currentMouseY - height / 2) * 0.02 * particle.radius

          // Draw particle with pulse effect
          const pulseScale = 1 + Math.sin(particle.pulsePhase) * 0.2
          const alpha = particle.alpha * (0.7 + Math.sin(particle.pulsePhase) * 0.3)

          ctx.beginPath()
          ctx.arc(
            particle.x + parallaxOffsetX,
            particle.y + parallaxOffsetY,
            particle.radius * pulseScale,
            0,
            Math.PI * 2
          )
          ctx.fillStyle = `rgba(34, 197, 94, ${alpha})`
          ctx.fill()

          // Draw glow
          const glowGradient = ctx.createRadialGradient(
            particle.x + parallaxOffsetX,
            particle.y + parallaxOffsetY,
            0,
            particle.x + parallaxOffsetX,
            particle.y + parallaxOffsetY,
            particle.radius * 4
          )
          glowGradient.addColorStop(0, `rgba(34, 197, 94, ${alpha * 0.5})`)
          glowGradient.addColorStop(1, 'rgba(34, 197, 94, 0)')
          
          ctx.beginPath()
          ctx.arc(
            particle.x + parallaxOffsetX,
            particle.y + parallaxOffsetY,
            particle.radius * 4,
            0,
            Math.PI * 2
          )
          ctx.fillStyle = glowGradient
          ctx.fill()
        })

        // Draw connecting lines between nearby particles
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.08)'
        ctx.lineWidth = 0.5
        
        for (let i = 0; i < particlesRef.current.length; i++) {
          for (let j = i + 1; j < particlesRef.current.length; j++) {
            const p1 = particlesRef.current[i]
            const p2 = particlesRef.current[j]
            const dx = p1.x - p2.x
            const dy = p1.y - p2.y
            const distance = Math.sqrt(dx * dx + dy * dy)

            if (distance < 150) {
              ctx.beginPath()
              ctx.moveTo(p1.x, p1.y)
              ctx.lineTo(p2.x, p2.y)
              ctx.globalAlpha = (1 - distance / 150) * 0.3
              ctx.stroke()
              ctx.globalAlpha = 1
            }
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('mousemove', handleMouseMove)
      cancelAnimationFrame(animationRef.current)
    }
  }, [initParticles])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ willChange: 'transform' }}
    />
  )
}

// Animated counter component
const AnimatedCounter = ({ 
  value, 
  suffix = '', 
  label,
  delay = 0 
}: { 
  value: number
  suffix?: string
  label: string
  delay?: number
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })
  const count = useMotionValue(0)
  const rounded = useTransform(count, (latest) => Math.round(latest))
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (isInView) {
      const timeout = setTimeout(() => {
        const controls = animate(count, value, {
          duration: 2,
          ease: [0.22, 1, 0.36, 1], // Custom easing for premium feel
        })
        
        const unsubscribe = rounded.on('change', (latest: number) => setDisplayValue(latest))
        
        return () => {
          controls.stop()
          unsubscribe()
        }
      }, delay * 1000)
      
      return () => clearTimeout(timeout)
    }
  }, [isInView, value, count, rounded, delay])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center"
    >
      <div className="flex items-baseline gap-1">
        <span className="text-4xl md:text-5xl font-bold tabular-nums bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
          {displayValue}
        </span>
        <span className="text-2xl md:text-3xl font-semibold text-accent">
          {suffix}
        </span>
      </div>
      <span className="text-sm text-zinc-500 mt-2 uppercase tracking-widest">
        {label}
      </span>
    </motion.div>
  )
}

// Magnetic Cyber-glow CTA Button - Follows cursor with spring physics
const MagneticButton = ({ children, href }: { children: React.ReactNode; href: string }) => {
  const ref = useRef<HTMLButtonElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [pulseKey, setPulseKey] = useState(0)
  
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  
  const springX = useSpring(x, { stiffness: 150, damping: 15, mass: 0.1 })
  const springY = useSpring(y, { stiffness: 150, damping: 15, mass: 0.1 })

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    const distX = (e.clientX - centerX) * 0.3
    const distY = (e.clientY - centerY) * 0.3
    x.set(distX)
    y.set(distY)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
    setIsHovered(false)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
    setPulseKey(prev => prev + 1)
  }

  return (
    <Link href={href} className="relative inline-block">
      <motion.button
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onMouseEnter={handleMouseEnter}
        style={{ x: springX, y: springY }}
        whileTap={{ scale: 0.95 }}
        className="relative px-12 py-5 bg-accent text-black font-bold text-xl rounded-2xl overflow-hidden shadow-2xl shadow-accent/20"
      >
        {/* Multi-layer animated glow system */}
        <div className="absolute inset-0 rounded-2xl">
          {/* Layer 1: Animated rotating conic gradient */}
          <motion.div
            className="absolute -inset-[3px] rounded-2xl"
            style={{
              background: 'conic-gradient(from 0deg, #22c55e, #4ade80, #22c55e, #16a34a, #22c55e)',
            }}
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          />
          
          {/* Layer 2: Inner glow with breathing effect */}
          <motion.div
            className="absolute inset-[1px] rounded-2xl bg-accent"
            animate={{
              opacity: isHovered ? [0.95, 1, 0.95] : [0.9, 0.95, 0.9],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </div>

        {/* Shockwave ripple effect on hover */}
        {isHovered && (
          <>
            <motion.div
              key={`pulse-${pulseKey}`}
              className="absolute inset-0 rounded-2xl border-2 border-white"
              initial={{ scale: 0.8, opacity: 0.8 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
            <motion.div
              key={`pulse2-${pulseKey}`}
              className="absolute inset-0 rounded-2xl border border-accent"
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
            />
          </>
        )}

        {/* Glare shine effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl overflow-hidden"
          initial={false}
          animate={isHovered ? { opacity: 1 } : { opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
            initial={{ x: '-100%' }}
            animate={isHovered ? { x: '200%' } : { x: '-100%' }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
          />
        </motion.div>

        {/* Button content with icon animation */}
        <span className="relative z-10 flex items-center gap-3">
          <motion.span
            animate={isHovered ? { y: [0, -2, 0] } : { y: 0 }}
            transition={{ duration: 0.5, repeat: isHovered ? Infinity : 0 }}
          >
            {children}
          </motion.span>
          <motion.svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={isHovered ? { x: [0, 5, 0], scale: [1, 1.1, 1] } : { x: 0 }}
            transition={{ duration: 0.6, repeat: isHovered ? Infinity : 0 }}
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </motion.svg>
        </span>
      </motion.button>

      {/* Ambient glow shadow */}
      <motion.div
        className="absolute inset-0 -z-10 rounded-2xl"
        animate={{
          boxShadow: isHovered
            ? '0 0 60px 20px rgba(34, 197, 94, 0.4), 0 0 100px 40px rgba(34, 197, 94, 0.2)'
            : '0 0 30px 10px rgba(34, 197, 94, 0.2)',
        }}
        transition={{ duration: 0.3 }}
      />
    </Link>
  )
}

// Cinematic text reveal component
const CinematicText = ({ 
  text, 
  className = '',
  delay = 0 
}: { 
  text: string
  className?: string
  delay?: number
}) => {
  const words = text.split(' ')
  
  return (
    <h1 className={className}>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-block mr-[0.25em]">
          {word.split('').map((char, charIndex) => (
            <motion.span
              key={charIndex}
              initial={{ opacity: 0, filter: 'blur(10px)', scale: 1.1 }}
              animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              transition={{
                duration: 0.6,
                delay: delay + (wordIndex * 0.1) + (charIndex * 0.03),
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block"
              style={{ willChange: 'filter, opacity, transform' }}
            >
              {char}
            </motion.span>
          ))}
        </span>
      ))}
    </h1>
  )
}

// Floating Ambient Orbs Component
const FloatingOrbs = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Large slow-moving gradient orb */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(34,197,94,0.15) 0%, rgba(34,197,94,0.05) 40%, transparent 70%)',
          filter: 'blur(60px)',
        }}
        animate={{
          x: ['-20%', '120%'],
          y: ['10%', '60%', '10%'],
        }}
        transition={{
          x: { duration: 25, repeat: Infinity, ease: 'linear' },
          y: { duration: 15, repeat: Infinity, ease: 'easeInOut' },
        }}
      />
      
      {/* Second orb */}
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(34,197,94,0.12) 0%, rgba(74,222,128,0.05) 40%, transparent 70%)',
          filter: 'blur(50px)',
        }}
        animate={{
          x: ['110%', '-20%'],
          y: ['50%', '20%', '50%'],
        }}
        transition={{
          x: { duration: 20, repeat: Infinity, ease: 'linear' },
          y: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
        }}
      />

      {/* Small accent orb */}
      <motion.div
        className="absolute w-[200px] h-[200px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(34,197,94,0.2) 0%, transparent 60%)',
          filter: 'blur(40px)',
        }}
        animate={{
          x: ['30%', '70%', '30%'],
          y: ['70%', '30%', '70%'],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  )
}

// Main Cinematic Hero Component
export default function CinematicHero() {
  const { t } = useLanguage()
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Smooth 3D tilt transforms
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [8, -8])
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-8, 8])
  const smoothRotateX = useSpring(rotateX, { stiffness: 100, damping: 20 })
  const smoothRotateY = useSpring(rotateY, { stiffness: 100, damping: 20 })

  // Parallax for different layers
  const layer1X = useTransform(mouseX, [-0.5, 0.5], [30, -30])
  const layer1Y = useTransform(mouseY, [-0.5, 0.5], [30, -30])
  const layer2X = useTransform(mouseX, [-0.5, 0.5], [15, -15])
  const layer2Y = useTransform(mouseY, [-0.5, 0.5], [15, -15])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const { clientX, clientY } = e
    const { innerWidth, innerHeight } = window
    mouseX.set((clientX - innerWidth / 2) / innerWidth)
    mouseY.set((clientY - innerHeight / 2) / innerHeight)
  }, [mouseX, mouseY])

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen w-full overflow-hidden bg-black flex items-center justify-center"
      style={{ perspective: '1000px' }}
    >
      {/* Layer 1: Animated Canvas Background */}
      <motion.div className="absolute inset-0" style={{ x: layer1X, y: layer1Y }}>
        <FuturisticBackground />
      </motion.div>

      {/* Layer 2: Floating Orbs */}
      <motion.div className="absolute inset-0" style={{ x: layer2X, y: layer2Y }}>
        <FloatingOrbs />
      </motion.div>

      {/* Layer 3: Gradient Overlays for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(34,197,94,0.15),transparent)]" />
      
      {/* Layer 4: Grid pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Main Content with 3D Tilt */}
      <motion.div 
        ref={contentRef}
        className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 text-center"
        style={{
          rotateX: smoothRotateX,
          rotateY: smoothRotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-8"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            {t('hero.tagline')}
          </span>
        </motion.div>

        {/* Main Heading with Cinematic Reveal */}
        <div className="mb-6">
          <CinematicText
            text={t('hero.title')}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight bg-gradient-to-b from-white via-white to-zinc-500 bg-clip-text text-transparent mb-4"
            delay={0.4}
          />
          
          <motion.div
            initial={{ opacity: 0, filter: 'blur(10px)', y: 20 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-3"
          >
            <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-accent">
              {t('hero.highlight')}
            </span>
            <motion.span
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.6, delay: 1.2, type: 'spring', stiffness: 200 }}
              className="text-4xl sm:text-5xl md:text-6xl"
            >
              ⚽
            </motion.span>
          </motion.div>
        </div>

        {/* 3D Football Pitch */}
        <FootballPitch3D />

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16"
        >
          <MagneticButton href="#venues">
            {t('buttons.bookNow')}
          </MagneticButton>
        </motion.div>

        {/* Live Statistics */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 max-w-4xl mx-auto pt-10 pb-16 border-t border-zinc-800/50"
        >
          <AnimatedCounter value={20} suffix="+" label="Premium Fields" delay={1.6} />
          <AnimatedCounter value={100} suffix="%" label="Real-time Availability" delay={1.8} />
          <AnimatedCounter value={500} suffix="+" label="Happy Players" delay={2.0} />
          <AnimatedCounter value={15} suffix="m" label="Booking Time" delay={2.2} />
        </motion.div>
      </motion.div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  )
}
