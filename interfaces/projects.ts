interface CreateProjectPayload {
  project_name: string
  client: number
  source_languages: number[]
  target_languages: number[]
  status: "active" | "inactive" 
//   status: "active" | "inactive" | "completed" | "on hold"
//   status: "active" | "inactive" | "completed" | "on hold"
}


export type { CreateProjectPayload }