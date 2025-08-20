import { Card, CardContent } from "@/components/ui/card"

interface JobStatsProps {
  totalJobs: number
  inProgress: number
  completed: number
  pending: number
}

export function JobStats({ totalJobs, inProgress, completed, pending }: JobStatsProps) {
  const stats = [
    {
      title: 'Total Jobs',
      value: totalJobs,
      icon: 'work',
      iconBg: '#6366F1', // Indigo
    },
    {
      title: 'In Progress',
      value: inProgress,
      icon: 'pending_actions',
      iconBg: '#0284C7', // Sky blue
    },
    {
      title: 'Completed',
      value: completed,
      icon: 'task_alt',
      iconBg: '#16A34A', // Green
    },
    {
      title: 'Pending',
      value: pending,
      icon: 'schedule',
      iconBg: '#F59E0B', // Amber
    },
  ]

  return (
    <>
      {stats.map((stat, index) => (
        <Card key={index} className="p-6 hover:shadow-lg transition-all duration-200 overflow-hidden relative group">
          <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-200" 
            style={{
              background: `linear-gradient(135deg, ${stat.iconBg} 0%, transparent 100%)`
            }}
          />
          <div className="flex items-center gap-6">
            <div className="flex-shrink-0">
              <span className="material-icons-round text-4xl" style={{ color: stat.iconBg }}>
                {stat.icon}
              </span>
            </div>
            <div>
              <h3 className="text-3xl font-bold mb-1" style={{ color: stat.iconBg }}>
                {stat.value}
              </h3>
              <p className="text-gray-600 text-base">{stat.title}</p>
            </div>
          </div>
        </Card>
      ))}
    </>
  )
}
