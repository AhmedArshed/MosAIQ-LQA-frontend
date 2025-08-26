export type UserBasicProfile = {
    id: number
    is_active: boolean
    last_login: string | null
    date_joined: string
    type : "basic"
}

export type LanguageSpecialization = {
    id: number
    name: string
    code: string
    
}

export type VendorUserProfile = {
    type : "vendor"
    id: number
    language_specializations: LanguageSpecialization[]
    rating: number
    total_projects: number
    display_id: string
    locale: string
}

export type ClientUserProfile = {
    type : "client"
    id: number
    industry: string
}

export type User = {
    id: number
    email: string
    first_name: string
    last_name: string
    display_name?: string
    role?:  "manager" | "admin" | "client" | "vendor" | "translator" | "reviewer"
    project_counter?: number
    status?: "active" | "inactive"
    profile: UserBasicProfile | VendorUserProfile | ClientUserProfile
} 

export type UserListResponse = {
  data: User[]
}


export type UseStatsOverview = {

    total_users: number
    active_users: number
    inactive_users: number
    staff_users: number
    admin_users: number
    recent_users_30_days: number
    users_with_projects: number
    users_without_projects: number
    total_projects: number

}

export type UserRoleCount = {
    role: string
    count: number
}

export type UserRoleDistribution = UserRoleCount[]


export type UserStats = {
    overview: UseStatsOverview
    role_distribution: UserRoleDistribution
}


export type UserStatsResponse = {
    data : UserStats

}



export type ManagerUserPayload = {
    display_name : string,
    email : string,
    password: string
}

export type ManagerUserCreateResponse = {
    id : number
    email: string
    is_active: boolean
    date_joined: string
}

export type ClientUserPayload = {
    display_name : string,
    email : string,
    password: string,
    industry: string
}

export type ClientUserCreateResponse = {
    id : number
    email: string
    display_name : string
    industry: string
}


export type VendorUserPayload = {
    display_name : string,
    email : string,
    password: string,
    language_specializations: number[],
    locale: string
}


export type VendorUserCreateResponse = {
    id : number
    email: string
    display_name : string
    language_specializations: LanguageSpecialization[]
    locale: string
}

export type UserRegisterPayload = {
  name: string
  email: string
  role: string
  client_id?: number
}

export type UserRegisterResponse = {
  id: number
  email: string
  name: string
  role: string
  is_active: boolean
  date_joined: string
}

export type GlobalUserCreatePayload = {
  name: string
  email: string
  role: "project_manager" | "translator" | "reviewer"
}