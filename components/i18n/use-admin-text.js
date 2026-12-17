"use client"

import { useCallback } from "react"

export default function useAdminText() {
  // Administration stays French; preserve the existing interpolation used by its screens.
  return useCallback((source, values) => {
    if (typeof source !== "string") return source
    const french = source.replace(/&apos;|&#39;/g, "'").replace(/&quot;/g, '"')
    return values ? french.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match) : french
  }, [])
}
