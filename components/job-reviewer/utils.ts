export const generateWordLevelDiff = (original: string, modified: string, trackChanges: boolean) => {
  // Handle undefined/null values
  const safeOriginal = original || ""
  const safeModified = modified || ""
  
  if (!trackChanges || safeOriginal === safeModified) {
    return safeModified
  }

  // Split into words while preserving spaces and punctuation
  const originalWords = safeOriginal.split(/(\s+)/)
  const modifiedWords = safeModified.split(/(\s+)/)
  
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
}

export const filterContextData = (data: string[][], sourceFilter: string, targetFilter: string) => {
  return data.slice(1).filter((row) => {
    const [id, source, target] = row
    const sourceMatch = source.toLowerCase().includes(sourceFilter.toLowerCase())
    const targetMatch = target.toLowerCase().includes(targetFilter.toLowerCase())
    return sourceMatch && targetMatch
  })
}

export const getKeyboardShortcuts = (
  currentSegmentIndex: number,
  totalSegments: number,
  isEditMode: boolean,
  hasChanges: boolean,
  handlers: {
    onPrevious: () => void
    onNext: () => void
    onAccept: () => void
    onReject: () => void
    onEdit: () => void
    onCancel: () => void
    onSubmit: () => void
  }
) => {
  return (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
      return
    }

    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault()
        if (currentSegmentIndex > 0) {
          handlers.onPrevious()
        }
        break
      case 'ArrowRight':
        e.preventDefault()
        if (currentSegmentIndex < totalSegments - 1) {
          handlers.onNext()
        }
        break
      case 'a':
      case 'A':
        if (!isEditMode) {
          e.preventDefault()
          handlers.onAccept()
        }
        break
      case 'r':
      case 'R':
        if (!isEditMode) {
          e.preventDefault()
          handlers.onReject()
        }
        break
      case 'e':
      case 'E':
        if (!isEditMode) {
          e.preventDefault()
          handlers.onEdit()
        }
        break
      case 'Escape':
        if (isEditMode) {
          e.preventDefault()
          handlers.onCancel()
        }
        break
      case 'Enter':
        if (isEditMode && hasChanges) {
          e.preventDefault()
          handlers.onSubmit()
        }
        break
    }
  }
} 