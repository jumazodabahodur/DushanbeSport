'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'

/**
 * PlayerEntranceHero - Видео фона с футболистом, выходящим на поле
 * При скролле: видео увеличивается и переходит к виду с поля
 */

export default function PlayerEntranceHero() {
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

  // Анимация видео - приближаемся к полю
  const videoScale = useTransform(smoothProgress, [0, 0.7], [1, 1.8])
  const videoY = useTransform(smoothProgress, [0, 0.7], ['0%', '-20%'])
  const videoOpacity = useTransform(smoothProgress, [0.5, 0.8], [1, 0])

  // Вид с поля (появляется)
  const fieldViewOpacity = useTransform(smoothProgress, [0.6, 0.9], [0, 1])
  
  // Контент
  const titleY = useTransform(smoothProgress, [0, 0.4], ['0%', '-100%'])
  const titleOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0])


  return (
    <section ref={containerRef} className="relative h-[300vh] bg-[#09090b]">
      <div className="sticky top-0 h-screen overflow-hidden">
        
        {/* Фон - туннель к полю */}
        <motion.div 
          className="absolute inset-0 z-10"
          style={{
            scale: videoScale,
            y: videoY,
            opacity: videoOpacity,
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1556056504-5c7696c4c28d?q=80&w=2400&auto=format&fit=crop"
            alt="Football stadium tunnel"
            className="absolute inset-0 w-full h-full object-cover"
          />
          
          {/* Градиент для читаемости текста */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/40 to-[#09090b]/60" />
        </motion.div>

        {/* Фото Роналдо на поле (появляется при скролле) */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            opacity: fieldViewOpacity,
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1518604664194-637f7eb15a16?q=80&w=2400&auto=format&fit=crop"
            alt="Football pitch grass"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-transparent" />
        </motion.div>

        {/* Контент поверх видео */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 pointer-events-none">
          <motion.div
            className="text-center pointer-events-auto px-4"
            style={{ y: titleY, opacity: titleOpacity }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight drop-shadow-2xl">
              Выходи на поле{' '}
              <span className="text-[#00FF66]">как чемпион</span>
            </h1>
            <p className="mt-6 text-xl text-zinc-300 max-w-2xl mx-auto drop-shadow-lg">
              Бронируй лучшие площадки Душанбе и играй как Роналдо
            </p>
            
            <motion.button
              className="mt-10 px-10 py-4 bg-[#00FF66] text-black font-bold text-lg rounded-full
                         hover:bg-[#00cc52] transition-all shadow-xl shadow-[#00FF66]/30"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Забронировать поле →
            </motion.button>
          </motion.div>
        </div>

        {/* Индикатор скролла */}
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-400 z-30"
          style={{ opacity: useTransform(smoothProgress, [0, 0.2], [1, 0]) }}
        >
          <span className="text-xs uppercase tracking-widest">Скролл для выхода на поле</span>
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
