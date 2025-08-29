import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react'
import { Segment } from '../types'

interface HeaderProps {
  fileName: string
  currentSegment: Segment
  currentSegmentIndex: number
  totalSegments: number
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
}

export function Header({
  fileName,
  currentSegment,
  currentSegmentIndex,
  totalSegments,
  onPrevious,
  onNext,
  onClose
}: HeaderProps) {
  return (
    <div className="bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg flex-shrink-0">
      <div className="max-w-full mx-auto px-2 py-2">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Close
          </Button>
          
          <div className="flex items-center gap-3">
            <span className="text-sm opacity-90">{fileName}</span>
            <Badge variant="secondary" className="bg-white/20 text-white">
              Segment {currentSegment.segmentId}
            </Badge>
            <span className="text-sm opacity-80">
              ({currentSegmentIndex + 1} of {totalSegments})
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onPrevious}
              disabled={currentSegmentIndex === 0}
              className="text-white hover:bg-white/20"
              title="Previous (←)"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onNext}
              disabled={currentSegmentIndex === totalSegments - 1}
              className="text-white hover:bg-white/20"
              title="Next (→)"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 