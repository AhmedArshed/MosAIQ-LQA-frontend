import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Segment } from '../types'

interface SegmentContentProps {
  currentSegment: Segment
}

export function SegmentContent({ currentSegment }: SegmentContentProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Card className="flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <CardTitle className="text-lg">Source</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
            {currentSegment.source}
          </div>
        </CardContent>
      </Card>

      <Card className="flex flex-col">
        <CardHeader className="pb-3 flex-shrink-0">
          <CardTitle className="text-lg">Target</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
            {currentSegment.target}
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 