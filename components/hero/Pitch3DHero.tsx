'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'

/**
 * Pitch3DHero - 3D поле с видом сверху (bird's eye view)
 * 
 * При скролле:
 * - Поле наклоняется (3D перспектива)
 * - Увеличивается и "входит" внутрь поля
 * - Переходит к виду с уровня газона
 */

export default function Pitch3DHero() {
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

  // ===== 3D ТРАНСФОРМАЦИИ ПОЛЯ =====
  
  // Наклон от 0 (вид сверху) к -65deg (входим в поле)
  const rotateX = useTransform(smoothProgress, [0, 0.6], [0, -65])
  
  // Масштаб: от 1 к 2.5 (приближаемся)
  const scale = useTransform(smoothProgress, [0, 0.6], [1, 2.5])
  
  // Сдвиг Y: поле движется вверх
  const y = useTransform(smoothProgress, [0, 0.6], ['0%', '-40%'])
  
  // Opacity: исчезает к концу
  const opacity = useTransform(smoothProgress, [0.4, 0.7], [1, 0])

  // ===== ВИД С ПОЛЯ (появляется) =====
  const fieldViewOpacity = useTransform(smoothProgress, [0.5, 0.8], [0, 1])
  const fieldViewScale = useTransform(smoothProgress, [0.5, 1], [1.2, 1])

  // ===== КОНТЕНТ =====
  const titleY = useTransform(smoothProgress, [0, 0.4], ['0%', '-100%'])
  const titleOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0])

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-[#09090b]">
      
      {/* Sticky контейнер */}
      <div className="sticky top-0 h-screen overflow-hidden">
        
        {/* ===== 3D ПОЛЕ СВЕРХУ ===== */}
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
              rotateX,
              scale,
              y,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Фото стадиона с видом сверху */}
            <img
              src="https://i.imgur.com/5z8ZQ0O.jpeg"
              alt="Stadium bird eye view"
              className="w-full h-full object-cover rounded-2xl shadow-2xl"
            />
          </motion.div>
        </motion.div>

        {/* ===== ВИД С ПОЛЯ (появляется при скролле) ===== */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            opacity: fieldViewOpacity,
            scale: fieldViewScale,
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1518604664194-637f7eb15a16?q=80&w=2400&auto=format&fit=crop"
            alt="Pitch level view"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-transparent" />
        </motion.div>

        {/* ===== КОНТЕНТ ===== */}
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
