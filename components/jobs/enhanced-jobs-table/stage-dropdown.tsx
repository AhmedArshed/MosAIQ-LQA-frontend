import { useState, useRef, useEffect } from 'react'
import { MoreHorizontal, CheckCircle, Circle } from 'lucide-react'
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
  onStageClick?: (stage: StageData) => void
}

export function StageDropdown({ stages, onStageClick }: StageDropdownProps) {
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
        <Card className="absolute right-0 top-full mt-1 w-48 py-1 shadow-lg border border-gray-200 rounded-lg z-50 max-h-64 overflow-y-auto bg-white">
          <div className="space-y-1">
            {stages && stages.length > 0 ? (
              stages.map((stage, index) => (
                <button
                  key={index}
                  onClick={() => handleStageClick(stage)}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 transition-colors"
                >
                  {getStageIcon(stage.status)}
                  <span className={getStageTextColor(stage.status)}>
                    {stage.name}
                  </span>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500">
                No stages available
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  )
} 