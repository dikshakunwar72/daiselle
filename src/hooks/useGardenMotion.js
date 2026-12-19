import { useEffect } from 'react'

/**
 * Mouse parallax for the whole site. Publishes the pointer position as
 * --mx / --my (-1 … 1) on <html>; elements with a .depth-* class drift by a
 * few pixels against it. Off for touch screens and reduced motion.
 */
export function useParallax(reduce) {
  useEffect(() => {
    const root = document.documentElement
    if (reduce || !window.matchMedia('(pointer: fine)').matches) {
      root.style.removeProperty('--mx')
      root.style.removeProperty('--my')
      return
    }
    let frame = 0
    let x = 0
    let y = 0
    const onMove = (e) => {
      x = (e.clientX / window.innerWidth - 0.5) * 2
      y = (e.clientY / window.innerHeight - 0.5) * 2
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0
          root.style.setProperty('--mx', x.toFixed(3))
          root.style.setProperty('--my', y.toFixed(3))
        })
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [reduce])
}

/**
 * Sections below the fold fade and slide in as they scroll into view, on
 * every page. New sections (later pages, lazy content) are picked up
 * automatically. Sections already on screen are left alone, so nothing flashes.
 */
export function useSectionReveal(reduce) {
  useEffect(() => {
    const main = document.getElementById('main')
    if (reduce || !main) return
    const seen = new WeakSet()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add('reveal-in')
          io.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.04 },
    )
    let frame = 0
    const scan = () => {
      frame = 0
      for (const section of main.querySelectorAll('section')) {
        if (seen.has(section) || section.parentElement?.closest('section')) continue
        seen.add(section)
        if (section.getBoundingClientRect().top < window.innerHeight * 0.92) continue
        section.classList.add('reveal')
        io.observe(section)
      }
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(scan)
    }
    scan()
    const mo = new MutationObserver(queue)
    mo.observe(main, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [reduce])
}
