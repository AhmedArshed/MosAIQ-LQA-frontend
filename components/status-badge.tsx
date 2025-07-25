import { Badge } from "@/components/ui/badge"

interface StatusBadgeProps {
  status: "pending" | "in-progress" | "review" | "completed" | "on-hold"
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "completed":
        return { label: "Completed", className: "bg-green-100 text-green-800" }
      case "in-progress":
        return { label: "In Progress", className: "bg-blue-100 text-blue-800" }
      case "review":
        return { label: "Review", className: "bg-yellow-100 text-yellow-800" }
      case "on-hold":
        return { label: "On Hold", className: "bg-red-100 text-red-800" }
      default:
        return { label: "Pending", className: "bg-gray-100 text-gray-800" }
    }
  }

  const config = getStatusConfig(status)

  return (
    <Badge variant="secondary" className={`text-xs h-5 ${config.className}`}>
      {config.label}
    </Badge>
  )
}
