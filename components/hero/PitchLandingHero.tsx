'use client'

import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'

/**
 * PitchLandingHero - Два вида поля с плавным переходом при скролле
 * 
 * Верхняя секция: Вид сверху (bird's eye view)
 * Нижняя секция: Вид с поля (pitch level from behind goal)
 * 
 * Анимация: При скролле верхнее изображение наклоняется (rotateX) и увеличивается (scale),
 * создавая эффект "приземления" на нижнее изображение
 */

export default function PitchLandingHero() {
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

  // ===== АНИМАЦИЯ ВЕРХНЕГО ИЗОБРАЖЕНИЯ =====
  
  // Наклон: от 0deg (плоско) к -60deg (смотрим вниз на поле)
  const topImageRotateX = useTransform(smoothProgress, [0, 0.5], [0, -60])
  
  // Масштаб: от 1 к 1.5 (приближаемся к полю)
  const topImageScale = useTransform(smoothProgress, [0, 0.5], [1, 1.5])
  
  // Opacity: исчезает к концу анимации
  const topImageOpacity = useTransform(smoothProgress, [0.3, 0.6], [1, 0])
  
  // Y-сдвиг: поднимаем изображение вверх
  const topImageY = useTransform(smoothProgress, [0, 0.5], ['0%', '-20%'])

  // ===== АНИМАЦИЯ НИЖНЕГО ИЗОБРАЖЕНИЯ =====
  
  // Нижнее изображение появляется плавно
  const bottomImageOpacity = useTransform(smoothProgress, [0.4, 0.7], [0, 1])
  
  // Небольшой zoom для динамики
  const bottomImageScale = useTransform(smoothProgress, [0.5, 1], [1.1, 1])

  // ===== АНИМАЦИЯ КОНТЕНТА =====
  
  // Заголовок улетает вверх
  const titleY = useTransform(smoothProgress, [0, 0.4], ['0%', '-100%'])
  const titleOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0])

  return (
    <section 
      ref={containerRef}
      className="relative h-[250vh] bg-[#09090b]"
    >
      {/* Sticky контейнер - всё движется внутри */}
      <div className="sticky top-0 h-screen overflow-hidden">
        
        {/* ===== НАВИГАЦИЯ - ФИКСИРОВАННАЯ ===== */}
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-[#00FF66]">
            DushanbeSports
          </div>
          <div className="hidden md:flex items-center gap-8 text-zinc-300">
            <a href="#" className="hover:text-white transition-colors">Площадки</a>
            <a href="#" className="hover:text-white transition-colors">Бронирования</a>
            <a href="#" className="hover:text-white transition-colors">Поддержка</a>
          </div>
          <button className="px-4 py-2 bg-[#00FF66] text-black font-semibold rounded-lg hover:bg-[#00cc52] transition-colors">
            Войти
          </button>
        </nav>

        {/* ===== ВЕРХНЕЕ ИЗОБРАЖЕНИЕ (Вид сверху) ===== */}
        <motion.div
          className="absolute inset-0 z-10"
          style={{
            rotateX: topImageRotateX,
            scale: topImageScale,
            y: topImageY,
            opacity: topImageOpacity,
            transformOrigin: 'center bottom',
            perspective: '1000px',
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1577223625816-7546f13df25d?q=80&w=2400&auto=format&fit=crop"
            alt="Football pitch top view"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Затемнение для читаемости текста */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#09090b]/60 via-[#09090b]/40 to-[#09090b]/80" />
        </motion.div>

        {/* ===== НИЖНЕЕ ИЗОБРАЖЕНИЕ (Вид с поля) ===== */}
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            opacity: bottomImageOpacity,
            scale: bottomImageScale,
          }}
        >
          <img
            src="https://images.unsplash.com/photo-1518604664194-637f7eb15a16?q=80&w=2400&auto=format&fit=crop"
            alt="Football pitch level view"
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Градиент снизу для плавного перехода к карточкам */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-transparent" />
        </motion.div>

        {/* ===== ГЛАВНЫЙ КОНТЕНТ ===== */}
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
                         hover:bg-[#00cc52] transition-all shadow-xl shadow-[#00FF66]/30
                         pointer-events-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Забронировать →
            </motion.button>
          </motion.div>

        </div>

        {/* ===== ИНДИКАТОР СКРОЛЛА ===== */}
        <motion.div 
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-400 z-30"
          style={{ opacity: useTransform(smoothProgress, [0, 0.2], [1, 0]) }}
        >
          <span className="text-xs uppercase tracking-widest">Скролл для приземления</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg className="w-6 h-6 text-[#00FF66]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7-7-7" />
            </svg>
          </motion.div>
        </motion.div>

        {/* ===== ЗАГЛУШКА ДЛЯ КАРТОЧЕК ===== */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 p-8 z-40"
          style={{ opacity: useTransform(smoothProgress, [0.8, 1], [0, 1]) }}
        >
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-6">
              Доступные площадки
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Здесь будут карточки VenueCard */}
              <div className="h-64 bg-[#131316]/80 backdrop-blur-xl rounded-2xl border border-zinc-800" />
              <div className="h-64 bg-[#131316]/80 backdrop-blur-xl rounded-2xl border border-zinc-800" />
              <div className="h-64 bg-[#131316]/80 backdrop-blur-xl rounded-2xl border border-zinc-800" />
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  )
}
