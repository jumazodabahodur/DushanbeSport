'use client'

import React, { useEffect, useRef } from 'react'

export default function MouseSpotlight() {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const dotRef   = useRef<HTMLDivElement>(null)
  const shown    = useRef(false)
  const raf      = useRef<number>(0)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => {
        const x = e.clientX
        const y = e.clientY
        if (outerRef.current) outerRef.current.style.transform = `translate(${x - 250}px,${y - 250}px)`
        if (innerRef.current) innerRef.current.style.transform = `translate(${x - 100}px,${y - 100}px)`
        if (dotRef.current)   dotRef.current.style.transform   = `translate(${x - 8}px,${y - 8}px)`

        if (!shown.current) {
          shown.current = true
          if (outerRef.current) outerRef.current.style.opacity = '1'
          if (innerRef.current) innerRef.current.style.opacity = '1'
          if (dotRef.current)   dotRef.current.style.opacity   = '1'
        }
      })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf.current)
    }
  }, [])

  return (
    <>
      {/* Большое мягкое свечение */}
      <div
        ref={outerRef}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: 500, height: 500,
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9998,
          opacity: 0,
          willChange: 'transform',
          background: 'radial-gradient(circle, rgba(0,255,102,0.13) 0%, rgba(0,255,102,0.04) 45%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      {/* Яркое ядро */}
      <div
        ref={innerRef}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: 200, height: 200,
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9998,
          opacity: 0,
          willChange: 'transform',
          background: 'radial-gradient(circle, rgba(0,255,102,0.35) 0%, rgba(0,255,102,0.08) 55%, transparent 70%)',
          filter: 'blur(28px)',
        }}
      />
      {/* Точка */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed', top: 0, left: 0,
          width: 16, height: 16,
          borderRadius: '50%',
          pointerEvents: 'none',
          zIndex: 9999,
          opacity: 0,
          willChange: 'transform',
          background: '#00FF66',
          boxShadow: '0 0 12px #00FF66, 0 0 28px #00FF66, 0 0 50px rgba(0,255,102,0.6)',
        }}
      />
    </>
  )
}
