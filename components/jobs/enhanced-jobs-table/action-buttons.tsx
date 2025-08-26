import { Pencil, Trash2, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface ActionButtonsProps {
  onEdit: () => void
  onDelete: () => void
  onReview: () => void
}

export function ActionButtons({ onEdit, onDelete, onReview }: ActionButtonsProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        onClick={onReview}
        className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
        title="Review LQA"
      >
        <Eye className="h-4 w-4 text-gray-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onEdit}
        className="h-8 w-8 p-0 hover:bg-gray-100"
      >
        <Pencil className="h-4 w-4 text-gray-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={onDelete}
        className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4 text-gray-600" />
      </Button>
    </div>
  )
} 