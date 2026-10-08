import { useEffect, useRef, useState } from 'react'

export function useViewport() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [viewport, setViewport] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    const measure = () => {
      const { width, height } = container.getBoundingClientRect()
      setViewport({ width, height })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  return { containerRef, viewport }
}
