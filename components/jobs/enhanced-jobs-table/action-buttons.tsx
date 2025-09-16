import { Pencil, Trash2, Eye, UserCheck, User, Gavel } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface ActionButtonsProps {
  onEdit: () => void
  onDelete: () => void
  onReview: () => void
  onTranslator?: () => void
  onReviewer2?: () => void
  onArbitrator?: () => void
  onViewCurrentStage?: () => void
}

export function ActionButtons({ onEdit, onDelete, onReview, onTranslator, onReviewer2, onArbitrator, onViewCurrentStage }: ActionButtonsProps) {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onReview}
              className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
            >
              <Eye className="h-4 w-4 text-gray-600" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
            <p>Review LQA - Open LQA reviewer interface</p>
          </TooltipContent>
        </Tooltip>
        
        {onTranslator && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onTranslator}
                className="h-8 w-8 p-0 hover:bg-green-50 hover:text-green-600"
              >
                <UserCheck className="h-4 w-4 text-gray-600" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
              <p>Translator Review - Open translator interface</p>
            </TooltipContent>
          </Tooltip>
        )}
        
        {onReviewer2 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onReviewer2}
                className="h-8 w-8 p-0 hover:bg-purple-50 hover:text-purple-600"
              >
                <User className="h-4 w-4 text-gray-600" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
              <p>Reviewer 2 - Open second reviewer interface</p>
              </TooltipContent>
          </Tooltip>
        )}
        
        {onArbitrator && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onArbitrator}
                className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
              >
                <Gavel className="h-4 w-4 text-gray-600" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
              <p>Arbitrator - Open arbitrator interface</p>
            </TooltipContent>
          </Tooltip>
        )}
        
        {/* View Current Stage icon */}
        {onViewCurrentStage && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onViewCurrentStage}
                className="h-8 w-8 p-0 hover:bg-orange-50 hover:text-orange-600"
              >
                <Eye className="h-4 w-4 text-gray-600" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
              <p>View Current Stage - Navigate to the current active stage</p>
            </TooltipContent>
          </Tooltip>
        )}
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              className="h-8 w-8 p-0 hover:bg-gray-100"
            >
              <Pencil className="h-4 w-4 text-gray-600" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
            <p>Edit Job - Modify job details and settings</p>
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4 text-gray-600" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" className="bg-gray-900 text-white text-sm">
            <p>Delete Job - Remove job from the system</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
} 