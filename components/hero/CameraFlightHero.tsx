'use client'

import React, { useRef, useState, useCallback } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'

// Game-style selector arrow — double-chevron with side ticks and neon glow
function GameArrow({ active }: { active: boolean }) {
  return (
    <motion.div
      className="pointer-events-none select-none"
      animate={{ y: active ? [0, 6, 0] : [0, 3, 0] }}
      transition={{
        duration: active ? 0.55 : 1.1,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <svg
        width="52"
        height="36"
        viewBox="0 0 52 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: active
            ? 'drop-shadow(0 0 8px #00FF66) drop-shadow(0 0 20px #00FF66) drop-shadow(0 0 40px #00cc52)'
            : 'drop-shadow(0 0 4px #00FF6688)',
          transition: 'filter 0.25s ease',
        }}
      >
        {/* Top chevron */}
        <path
          d="M8 3 L26 15 L44 3"
          stroke="#00FF66"
          strokeWidth={active ? 3.5 : 2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'stroke-width 0.2s' }}
        />
        {/* Bottom chevron */}
        <path
          d="M8 14 L26 26 L44 14"
          stroke="#00FF66"
          strokeWidth={active ? 3.5 : 2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={active ? 0.7 : 0.45}
          style={{ transition: 'stroke-width 0.2s, stroke-opacity 0.2s' }}
        />
        {/* Left tick marks */}
        <line x1="0" y1="9"  x2="9"  y2="9"  stroke="#00FF66" strokeWidth="2" strokeLinecap="round" strokeOpacity={active ? 1 : 0.5} />
        <line x1="0" y1="20" x2="6"  y2="20" stroke="#00FF66" strokeWidth="1.5" strokeLinecap="round" strokeOpacity={active ? 0.7 : 0.3} />
        {/* Right tick marks */}
        <line x1="43" y1="9"  x2="52" y2="9"  stroke="#00FF66" strokeWidth="2" strokeLinecap="round" strokeOpacity={active ? 1 : 0.5} />
        <line x1="46" y1="20" x2="52" y2="20" stroke="#00FF66" strokeWidth="1.5" strokeLinecap="round" strokeOpacity={active ? 0.7 : 0.3} />
        {/* Center dot under bottom chevron */}
        <circle cx="26" cy="33" r={active ? 2.5 : 1.5} fill="#00FF66" opacity={active ? 1 : 0.4} style={{ transition: 'r 0.2s, opacity 0.2s' }} />
      </svg>
    </motion.div>
  )
}

export default function CameraFlightHero() {
  const containerRef = useRef<HTMLDivElement>(null)
  // hovered   → triggers card lift immediately
  // arrowLit  → triggers arrow glow after 200ms delay (sequential effect)
  const [hovered, setHovered]   = useState<number | null>(null)
  const [arrowLit, setArrowLit] = useState<number | null>(null)
  const arrowTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleEnter = useCallback((i: number) => {
    setHovered(i)
    if (arrowTimer.current) clearTimeout(arrowTimer.current)
    arrowTimer.current = setTimeout(() => setArrowLit(i), 210)
  }, [])

  const handleLeave = useCallback(() => {
    setHovered(null)
    setArrowLit(null)
    if (arrowTimer.current) clearTimeout(arrowTimer.current)
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 28,
    restDelta: 0.001,
  })

  // Заголовок улетает вверх
  const titleOpacity = useTransform(smoothProgress, [0, 0.25], [1, 0])
  const titleY = useTransform(smoothProgress, [0, 0.25], ['0%', '-100%'])

  // Видео тоннеля
  const videoOpacity = useTransform(smoothProgress, [0, 0.45], [0.4, 0])

  // Поле с 3D трансформацией - взлет камеры
  const fieldOpacity = useTransform(smoothProgress, [0.1, 0.5], [0, 1])
  const fieldRotateX = useTransform(smoothProgress, [0, 0.7], [55, 0])
  const fieldScale = useTransform(smoothProgress, [0, 0.7], [1.5, 1])
  const fieldY = useTransform(smoothProgress, [0, 0.7], ['25%', '0%'])

  // Индикатор скролла
  const scrollIndicatorOpacity = useTransform(smoothProgress, [0, 0.12], [1, 0])

  return (
    // Контейнер высотой 300vh "удерживает" скролл, пока идёт анимация
    <section ref={containerRef} className="relative h-[300vh] bg-[#09090b]">

      {/* ── Sticky viewport: остаётся на месте, пока прокручивается 300vh ── */}
      <div
        className="sticky top-0 h-screen overflow-hidden"
        // Перспектива задаёт "глубину" 3D-пространства для дочерних элементов
        style={{ perspective: '1200px', perspectiveOrigin: '50% 60%' }}
      >

        {/* СЛОЙ 1: Видео тоннеля - tunnel-video */}
        <motion.div
          className="absolute inset-0 z-20"
          style={{ opacity: videoOpacity }}
        >
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            poster="https://images.unsplash.com/photo-1556056504-5c7696c4c28d?q=80&w=2400&auto=format&fit=crop"
          >
            <source src="/videos/tunnel-video.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-[#09090b]/40" />
        </motion.div>

        {/* СЛОЙ 2: 3 лучших стадиона — красивая сетка с 3D-трансформацией */}
        <motion.div
          className="absolute inset-0 z-40 flex items-center justify-center px-8"
          style={{
            opacity: fieldOpacity,
            transformOrigin: '50% 55%',
            rotateX: fieldRotateX,
            scale: fieldScale,
            y: fieldY,
          }}
        >
          {/* Красивый фон — видео стадиона с затемнением */}
          <div className="absolute inset-0">
            <video
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            >
              <source src="/A_cinematic_ultra_high_defini.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/80 via-[#0a1628]/60 to-[#09090b]/80" />
          </div>

          {/* Анимированные частицы/звёзды */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-[#00FF66] rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  opacity: [0.2, 1, 0.2],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          {/* Сетка 3 стадионов */}
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full pt-12">

            {/* Стадион 1 */}
            <div className="relative flex flex-col items-center">
              {/* Game arrow — lights up AFTER card lifts */}
              <div
                className="absolute -top-12 left-1/2 -translate-x-1/2 z-50"
                style={{ opacity: arrowLit === 0 ? 1 : 0.22, transition: 'opacity 0.2s ease' }}
              >
                <GameArrow active={arrowLit === 0} />
              </div>
              <motion.div
                className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer bg-zinc-900"
                onHoverStart={() => handleEnter(0)}
                onHoverEnd={handleLeave}
                animate={{
                  y: hovered === 0 ? -18 : 0,
                  scale: hovered === 0 ? 1.03 : 1,
                  boxShadow: hovered === 0
                    ? '0 32px 64px rgba(0,0,0,0.6), 0 0 40px rgba(0,255,102,0.18)'
                    : '0 8px 24px rgba(0,0,0,0.4)',
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.img
                  src="https://images.unsplash.com/photo-1522778119026-d647f0565c6a?q=80&w=800&auto=format&fit=crop"
                  alt="Арена Сино"
                  className="absolute inset-0 w-full h-full object-cover"
                  animate={{ scale: hovered === 0 ? 1.08 : 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="text-[#00FF66] text-xs font-bold uppercase tracking-wider">Sino District</span>
                  <h3 className="text-white text-xl font-bold mt-1">Арена Сино</h3>
                  <p className="text-zinc-300 text-sm mt-2">⭐ 4.9 · от 150 TJS/час</p>
                  <div className="flex gap-2 mt-3">
                    <span className="px-2 py-1 bg-[#00FF66]/20 text-[#00FF66] text-[10px] rounded-full">Premium</span>
                    <span className="px-2 py-1 bg-white/10 text-white text-[10px] rounded-full">Night lights</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Стадион 2 — центральный (ТОП) */}
            <div className="relative flex flex-col items-center">
              {/* Game arrow — featured always glows, extra bright after delay */}
              <div
                className="absolute -top-12 left-1/2 -translate-x-1/2 z-50"
                style={{ opacity: arrowLit === 1 ? 1 : 0.7, transition: 'opacity 0.2s ease' }}
              >
                <GameArrow active={arrowLit === 1 || hovered === null} />
              </div>
              <motion.div
                className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer bg-zinc-900"
                onHoverStart={() => handleEnter(1)}
                onHoverEnd={handleLeave}
                animate={{
                  y: hovered === 1 ? -18 : hovered === null ? -8 : 0,
                  scale: hovered === 1 ? 1.03 : hovered === null ? 1.01 : 1,
                  boxShadow: hovered === 1
                    ? '0 32px 64px rgba(0,0,0,0.6), 0 0 60px rgba(0,255,102,0.3)'
                    : '0 16px 40px rgba(0,0,0,0.5), 0 0 30px rgba(0,255,102,0.15)',
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Ring border */}
                <div className="absolute inset-0 rounded-2xl ring-2 ring-[#00FF66]/40 z-30 pointer-events-none" />
                {/* Featured badge */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40">
                  <span className="px-3 py-1 bg-[#00FF66] text-black text-[10px] font-bold rounded-full shadow-lg shadow-[#00FF66]/30">
                    ⭐ ТОП ВЫБОР
                  </span>
                </div>
                <motion.img
                  src="https://images.unsplash.com/photo-1556056504-5c7696c4c28d?q=80&w=800&auto=format&fit=crop"
                  alt="Зарафшон Арена"
                  className="absolute inset-0 w-full h-full object-cover"
                  animate={{ scale: hovered === 1 ? 1.08 : 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="text-[#00FF66] text-xs font-bold uppercase tracking-wider">Somoni District</span>
                  <h3 className="text-white text-xl font-bold mt-1">Зарафшон Арена</h3>
                  <p className="text-zinc-300 text-sm mt-2">⭐ 5.0 · от 120 TJS/час</p>
                  <div className="flex gap-2 mt-3">
                    <span className="px-2 py-1 bg-[#00FF66] text-black text-[10px] rounded-full">Best Value</span>
                    <span className="px-2 py-1 bg-white/10 text-white text-[10px] rounded-full">FIFA Standard</span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Стадион 3 */}
            <div className="relative flex flex-col items-center">
              {/* Game arrow — lights up AFTER card lifts */}
              <div
                className="absolute -top-12 left-1/2 -translate-x-1/2 z-50"
                style={{ opacity: arrowLit === 2 ? 1 : 0.22, transition: 'opacity 0.2s ease' }}
              >
                <GameArrow active={arrowLit === 2} />
              </div>
              <motion.div
                className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden cursor-pointer bg-zinc-900"
                onHoverStart={() => handleEnter(2)}
                onHoverEnd={handleLeave}
                animate={{
                  y: hovered === 2 ? -18 : 0,
                  scale: hovered === 2 ? 1.03 : 1,
                  boxShadow: hovered === 2
                    ? '0 32px 64px rgba(0,0,0,0.6), 0 0 40px rgba(0,255,102,0.18)'
                    : '0 8px 24px rgba(0,0,0,0.4)',
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.img
                  src="https://images.unsplash.com/photo-1577223625816-7546f13df25d?q=80&w=800&auto=format&fit=crop"
                  alt="Пойтахт Спорт"
                  className="absolute inset-0 w-full h-full object-cover"
                  animate={{ scale: hovered === 2 ? 1.08 : 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5">
                  <span className="text-[#00FF66] text-xs font-bold uppercase tracking-wider">Firdavsi District</span>
                  <h3 className="text-white text-xl font-bold mt-1">Пойтахт Спорт</h3>
                  <p className="text-zinc-300 text-sm mt-2">⭐ 4.8 · от 180 TJS/час</p>
                  <div className="flex gap-2 mt-3">
                    <span className="px-2 py-1 bg-[#00FF66]/20 text-[#00FF66] text-[10px] rounded-full">Luxury</span>
                    <span className="px-2 py-1 bg-white/10 text-white text-[10px] rounded-full">Covered</span>
                  </div>
                </div>
              </motion.div>
            </div>

          </div>
        </motion.div>

        {/* СЛОЙ 3: Главный заголовок + кнопка */}
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 pointer-events-none">
          <motion.div
            className="text-center pointer-events-auto"
            style={{ y: titleY, opacity: titleOpacity }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight drop-shadow-2xl">
              Найдите идеальное <span className="text-[#00FF66]">поле</span>
            </h1>
            <p className="mt-6 text-xl text-zinc-300 max-w-2xl mx-auto">
              Бронируйте лучшие футбольные площадки Душанбе онлайн
            </p>
            <motion.button
              className="mt-10 px-10 py-4 bg-[#00FF66] text-black font-bold text-lg rounded-full
                         hover:bg-[#00cc52] transition-all shadow-xl shadow-[#00FF66]/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Забронировать →
            </motion.button>
          </motion.div>
        </div>

        {/* СЛОЙ 4: Индикатор скролла (исчезает при начале скролла) */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2"
          style={{ opacity: scrollIndicatorOpacity }}
        >
          <span className="text-xs text-zinc-400 uppercase tracking-widest">Скролл для взлета</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg className="w-6 h-6 text-[#00FF66]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7-7-7" />
            </svg>
          </motion.div>
        </motion.div>

      </div>
    </section>
  )
}