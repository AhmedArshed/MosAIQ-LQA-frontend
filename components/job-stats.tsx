import { Card, CardContent } from "@/components/ui/card"

interface JobStatsProps {
  totalJobs: number
  inProgress: number
  completed: number
  pending: number
}

export function JobStats({ totalJobs, inProgress, completed, pending }: JobStatsProps) {
  return (
    <div className="grid grid-cols-4 gap-3 mb-4">
      <Card className="p-2 rounded-lg">
        <CardContent className="p-0">
          <div className="text-lg font-bold text-gray-900">{totalJobs}</div>
          <div className="text-xs text-gray-600">Total Jobs</div>
        </CardContent>
      </Card>
      <Card className="p-2 rounded-lg">
        <CardContent className="p-0">
          <div className="text-lg font-bold text-gray-900">{inProgress}</div>
          <div className="text-xs text-gray-600">In Progress</div>
        </CardContent>
      </Card>
      <Card className="p-2 rounded-lg">
        <CardContent className="p-0">
          <div className="text-lg font-bold text-gray-900">{completed}</div>
          <div className="text-xs text-gray-600">Completed</div>
        </CardContent>
      </Card>
      <Card className="p-2 rounded-lg">
        <CardContent className="p-0">
          <div className="text-lg font-bold text-gray-900">{pending}</div>
          <div className="text-xs text-gray-600">Pending</div>
        </CardContent>
      </Card>
    </div>
  )
}
