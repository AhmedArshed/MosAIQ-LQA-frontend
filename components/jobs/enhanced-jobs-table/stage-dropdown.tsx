import { useState, useRef, useEffect } from 'react'
import { MoreHorizontal, CheckCircle, Circle, Eye, UserCheck, User, Gavel } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface StageData {
  name: string
  status: "completed" | "in-progress" | "pending" | "failed"
  totalTasks: number
  completedTasks: number
  agents: Array<{
    name: string
    completed: number
    total: number
  }>
}

interface StageDropdownProps {
  stages: StageData[]
  jobId: string
  onStageClick?: (stage: StageData) => void
  onReview?: () => void
  onTranslator?: () => void
  onReviewer2?: () => void
}

export function StageDropdown({ 
  stages, 
  jobId, 
  onStageClick, 
  onReview, 
  onTranslator, 
  onReviewer2 
}: StageDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const getStageIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-3 w-3 text-green-600" />
      case 'in-progress':
        return <Circle className="h-3 w-3 text-green-500 fill-current" />
      case 'pending':
      case 'failed':
      default:
        return <Circle className="h-3 w-3 text-gray-400" />
    }
  }

  const getStageTextColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-gray-900'
      case 'in-progress':
        return 'text-green-700 font-medium'
      case 'pending':
      case 'failed':
      default:
        return 'text-gray-500'
    }
  }

  const handleStageClick = (stage: StageData) => {
    if (onStageClick) {
      onStageClick(stage)
    }
    setIsOpen(false)
  }

  const handleActionClick = (action: 'review' | 'translator' | 'reviewer2' | 'arbitrator') => {
    const url = action === 'review' 
      ? `/review/${jobId}` 
      : action === 'translator' 
        ? `/translator/${jobId}` 
        : action === 'reviewer2'
          ? `/reviewer2/${jobId}`
          : `/arbitrator/${jobId}`
    
    window.open(url, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="h-8 w-8 p-0 hover:bg-gray-100"
      >
        <MoreHorizontal className="h-4 w-4 text-gray-600" />
      </Button>

      {isOpen && (
        <Card className="absolute right-0 top-full mt-1 w-56 py-1 shadow-lg border border-gray-200 rounded-lg z-[9999] max-h-80 overflow-y-auto bg-white">
          <div className="space-y-1">
            {/* Action Buttons Section */}
            <div className="px-3 py-2 border-b border-gray-100">
              <div className="text-xs font-medium text-gray-500 mb-2">Actions</div>
              <div className="space-y-1">
                <button
                  onClick={() => handleActionClick('review')}
                  className="w-full px-2 py-1.5 text-left text-sm hover:bg-blue-50 flex items-center gap-2 transition-colors rounded"
                >
                  <Eye className="h-3 w-3 text-blue-600" />
                  <span className="text-blue-700">Review LQA</span>
                </button>
                <button
                  onClick={() => handleActionClick('translator')}
                  className="w-full px-2 py-1.5 text-left text-sm hover:bg-green-50 flex items-center gap-2 transition-colors rounded"
                >
                  <UserCheck className="h-3 w-3 text-green-600" />
                  <span className="text-green-700">Translator Review</span>
                </button>
                <button
                  onClick={() => handleActionClick('reviewer2')}
                  className="w-full px-2 py-1.5 text-left text-sm hover:bg-purple-50 flex items-center gap-2 transition-colors rounded"
                >
                  <User className="h-3 w-3 text-purple-600" />
                  <span className="text-purple-700">Reviewer 2</span>
                </button>
                <button
                  onClick={() => handleActionClick('arbitrator')}
                  className="w-full px-2 py-1.5 text-left text-sm hover:bg-orange-50 flex items-center gap-2 transition-colors rounded"
                >
                  <Gavel className="h-3 w-3 text-orange-600" />
                  <span className="text-orange-700">Arbitrator</span>
                </button>
              </div>
            </div>

            {/* Stages Section */}
            <div className="px-3 py-2">
              <div className="text-xs font-medium text-gray-500 mb-2">Stages</div>
              {stages && stages.length > 0 ? (
                <div className="space-y-1">
                  {stages.map((stage, index) => (
                    <button
                      key={index}
                      onClick={() => handleStageClick(stage)}
                      className="w-full px-2 py-1.5 text-left text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors rounded"
                    >
                      {getStageIcon(stage.status)}
                      <span className={getStageTextColor(stage.status)}>
                        {stage.name}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-2 py-1.5 text-sm text-gray-500">
                  No stages available
                </div>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
} 