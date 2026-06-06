'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'

/**
 * CinematicPitchHero - Кинематографичное "приземление" на футбольное поле
 * 
 * Сценарий анимации:
 * 1. Начало: Вид сверху на поле (top-down), заголовок виден
 * 2. Скролл: Камера опускается, поле наклоняется (3D tilt), приближается
 * 3. Финал: Уровень глаз, карточки появляются снизу
 */

export default function CinematicPitchHero() {
  const containerRef = useRef<HTMLDivElement>(null)

  // Отслеживаем прогресс скролла
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  })

  // Физика пружины для плавности
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  })

  // ===== ТРАНСФОРМАЦИЯ ПОЛЯ (3D Tilt + Zoom) =====
  
  // Масштаб: от 1 (далеко) до 2.2 (приближение к газону)
  const fieldScale = useTransform(smoothProgress, [0, 0.7], [1, 2.2])
  
  // Вращение X: от -75deg (вид сверху) до 0deg (уровень глаз)
  const fieldRotateX = useTransform(smoothProgress, [0, 0.7], [-75, 0])
  
  // Сдвиг Y: поднимаем поле чтобы создать эффект "приземления"
  const fieldY = useTransform(smoothProgress, [0, 0.7], ['20%', '-30%'])
  
  // Opacity поля: всегда видно, но с тонким глоу
  const fieldOpacity = useTransform(smoothProgress, [0, 0.3, 0.8], [0.6, 1, 0.4])

  // ===== АНИМАЦИЯ КОНТЕНТА =====
  
  // Заголовок: улетает вверх и исчезает
  const titleY = useTransform(smoothProgress, [0, 0.4], ['0%', '-150%'])
  const titleOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0])
  
  // Кнопка: улетает чуть позже
  const buttonY = useTransform(smoothProgress, [0, 0.35], ['0%', '-100%'])
  const buttonOpacity = useTransform(smoothProgress, [0.1, 0.35], [1, 0])

  return (
    <section 
      ref={containerRef}
      className="relative h-[300vh] bg-[#09090b]"
    >
      {/* Sticky контейнер - фиксирует анимацию на экране */}
      <div className="sticky top-0 h-screen overflow-hidden">
        
        {/* ===== 3D СЦЕНА С ПЕРСПЕКТИВОЙ ===== */}
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ perspective: '1200px' }}
        >
          
          {/* Поле с 3D трансформацией */}
          <motion.div
            className="relative w-[150vw] h-[150vh]"
            style={{
              scale: fieldScale,
              rotateX: fieldRotateX,
              y: fieldY,
              opacity: fieldOpacity,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* SVG Футбольное поле - вид сверху */}
            <svg 
              viewBox="0 0 105 68" 
              className="w-full h-full"
              preserveAspectRatio="xMidYMid slice"
            >
              {/* Газон */}
              <rect width="105" height="68" fill="#1a4a2e" />
              
              {/* Трава (текстура) */}
              <pattern id="grass" patternUnits="userSpaceOnUse" width="2" height="2">
                <rect width="2" height="2" fill="#1a4a2e" />
                <rect width="1" height="2" fill="#1d5233" />
              </pattern>
              <rect width="105" height="68" fill="url(#grass)" />
              
              {/* Линии поля - НЕОНОВО-ЗЕЛЁНЫЕ */}
              <g 
                stroke="#00FF66" 
                strokeWidth="0.3" 
                fill="none"
                filter="drop-shadow(0 0 2px #00FF66)"
              >
                {/* Внешняя линия */}
                <rect x="0" y="0" width="105" height="68" />
                
                {/* Центральная линия */}
                <line x1="52.5" y1="0" x2="52.5" y2="68" />
                
                {/* Центральный круг */}
                <circle cx="52.5" cy="34" r="9.15" />
                <circle cx="52.5" cy="34" r="0.3" fill="#00FF66" />
                
                {/* Левая штрафная */}
                <rect x="0" y="13.84" width="16.5" height="40.32" />
                <rect x="0" y="24.84" width="5.5" height="18.32" />
                
                {/* Правая штрафная */}
                <rect x="88.5" y="13.84" width="16.5" height="40.32" />
                <rect x="99.5" y="24.84" width="5.5" height="18.32" />
                
                {/* Угловые секторы */}
                <path d="M 0 0 Q 1 1 0 1" />
                <path d="M 105 0 Q 104 1 105 1" />
                <path d="M 0 68 Q 1 67 0 67" />
                <path d="M 105 68 Q 104 67 105 67" />
              </g>
              
              {/* Мяч по центру - светится */}
              <g transform="translate(52.5, 34)">
                <circle r="1" fill="#fff" filter="drop-shadow(0 0 8px #00FF66)">
                  <animate 
                    attributeName="opacity" 
                    values="0.8;1;0.8" 
                    dur="2s" 
                    repeatCount="indefinite" 
                  />
                </circle>
              </g>
            </svg>
            
          </motion.div>
        </div>

        {/* ===== ГЛАВНЫЙ КОНТЕНТ (Hero) ===== */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          
          {/* Заголовок */}
          <motion.div
            className="text-center"
            style={{ y: titleY, opacity: titleOpacity }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight">
              Найдите идеальное{' '}
              <span className="text-[#00FF66]">поле</span>
            </h1>
            <p className="mt-4 text-lg text-zinc-400 max-w-xl mx-auto">
              Бронируйте лучшие футбольные площадки Душанбе онлайн
            </p>
          </motion.div>

          {/* Кнопка CTA */}
          <motion.button
            className="mt-8 px-8 py-4 bg-[#00FF66] text-black font-bold rounded-full
                       hover:bg-[#00cc52] transition-colors shadow-lg shadow-[#00FF66]/30"
            style={{ y: buttonY, opacity: buttonOpacity }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Забронировать →
          </motion.button>

        </div>

        {/* ===== ИНДИКАТОР СКРОЛЛА ===== */}
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-500"
          initial={{ opacity: 1 }}
          style={{ opacity: useTransform(smoothProgress, [0, 0.2], [1, 0]) }}
        >
          <span className="text-xs uppercase tracking-widest">Скролл вниз</span>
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
