'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'

/**
 * Stadium3D - 3D стадион с видом сверху
 * 
 * При скролле: камера наклоняется и "входит" внутрь поля
 */

export default function Stadium3D() {
  const containerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  // Анимация камеры - приближаемся к полю
  const scale = useTransform(smoothProgress, [0, 0.7], [1, 2.2])
  const y = useTransform(smoothProgress, [0, 0.7], ['0%', '-15%'])
  const opacity = useTransform(smoothProgress, [0.5, 0.8], [1, 0])

  // Вид с поля (появляется)
  const fieldViewOpacity = useTransform(smoothProgress, [0.5, 0.8], [0, 1])
  
  // Контент
  const titleY = useTransform(smoothProgress, [0, 0.4], ['0%', '-100%'])
  const titleOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0])

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-[#09090b]">
      <div className="sticky top-0 h-screen overflow-hidden">
        
        {/* 3D Стадион */}
        <motion.div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ 
            perspective: '1500px',
            opacity 
          }}
        >
          <motion.div
            className="relative w-[140vw] h-[140vh]"
            style={{
              scale,
              y,
            }}
          >
            {/* Фото стадиона сверху */}
            <img
              src="https://images.unsplash.com/photo-1577223625816-7546f13df25d?q=80&w=2400&auto=format&fit=crop"
              alt="Stadium aerial view"
              className="w-full h-full object-cover"
            />
            {/* Градиент для читаемости текста */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/30 via-transparent to-[#09090b]/60" />
          </motion.div>
        </motion.div>

        {/* Вид с поля (появляется при скролле) */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            opacity: fieldViewOpacity,
          }}
        >
          <div className="absolute inset-0 bg-[#1a4a2e]" />
          {/* Полоски газона */}
          <div className="absolute inset-0 opacity-30" 
            style={{
              background: 'repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(255,255,255,0.1) 50px, rgba(255,255,255,0.1) 100px)'
            }}
          />
        </motion.div>

        {/* Контент */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
          <motion.div
            className="text-center pointer-events-auto"
            style={{ y: titleY, opacity: titleOpacity }}
          >
            <h1 className="text-6xl md:text-8xl font-bold text-white tracking-tight drop-shadow-2xl">
              Найдите идеальное{' '}
              <span className="text-[#00FF66]">поле</span>
            </h1>
            <p className="mt-6 text-xl text-zinc-300 max-w-2xl mx-auto drop-shadow-lg">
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

        {/* Индикатор скролла */}
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-400 z-30"
          style={{ opacity: useTransform(smoothProgress, [0, 0.2], [1, 0]) }}
        >
          <span className="text-xs uppercase tracking-widest">Скролл для входа на поле</span>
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
