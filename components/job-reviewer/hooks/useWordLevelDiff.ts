"use client"

import { useCallback } from 'react'

export function useWordLevelDiff() {
  const generateWordLevelDiff = useCallback((original: string, modified: string, trackChanges: boolean = true) => {
    if (!trackChanges || original === modified) {
      return modified
    }

    // Split into words while preserving spaces and punctuation
    const originalWords = original.split(/(\s+)/)
    const modifiedWords = modified.split(/(\s+)/)
    
    let result = []
    let i = 0, j = 0
    
    while (i < originalWords.length || j < modifiedWords.length) {
      if (i < originalWords.length && j < modifiedWords.length && originalWords[i] === modifiedWords[j]) {
        // Words match, add as-is
        result.push(originalWords[i])
        i++
        j++
      } else {
        // Words don't match, show changes
        if (i < originalWords.length) {
          // Word was removed from original
          result.push(`<span class="bg-red-100 text-red-600 line-through px-1 rounded" title="Removed word">${originalWords[i]}</span>`)
          i++
        }
        if (j < modifiedWords.length) {
          // Word was added in modified
          result.push(`<span class="bg-green-100 text-green-800 px-1 rounded font-medium" title="Added word">${modifiedWords[j]}</span>`)
          j++
        }
      }
    }
    
    return result.join('')
  }, [])

  return { generateWordLevelDiff }
}
