import type React from "react"
import { Progress } from "@/components/ui/progress"

interface VendorAssignmentProps {
  totalAssignedTasks: number
  totalReviewedTasks: number
  unassignedTasks: number
}

const VendorAssignment: React.FC<VendorAssignmentProps> = ({
  totalAssignedTasks,
  totalReviewedTasks,
  unassignedTasks,
}) => {
  return (
    <div>
      {/* Overall Progress */}
      <div className="mt-3">
        <div className="flex justify-between text-xs text-gray-600 mb-2">
          <span>Vendor Review Progress</span>
          <span>
            {totalReviewedTasks}/{totalAssignedTasks} assigned tasks reviewed
          </span>
        </div>
        <Progress
          value={totalAssignedTasks > 0 ? (totalReviewedTasks / totalAssignedTasks) * 100 : 0}
          className="h-2"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{unassignedTasks} unassigned</span>
          <span>
            {totalAssignedTasks > 0 ? Math.round((totalReviewedTasks / totalAssignedTasks) * 100) : 0}% reviewed
          </span>
        </div>
      </div>
    </div>
  )
}

export default VendorAssignment
