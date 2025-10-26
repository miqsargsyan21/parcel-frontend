const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3333"

export interface Project {
  id: string
  projectName: string
  address: string
  city: string
  state: string
  postalCode: string
  zoningCode: string
  zoneType: string
  parcelNumber: string
  areaSqM: number
  latitude: number
  longitude: number
  notes: string
  createdAt: Date | string
  updatedAt: Date | string
}

export interface ProjectsResponse {
  data: Project[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface SearchParams {
  search?: string
  zoningCode?: string
  zoneType?: string
  page?: number
  limit?: number
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Request failed" }))
        throw new Error(error.message || `HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error("[v0] API request failed:", error)
      throw error
    }
  }

  // Get all projects with optional search/filter
  async getProjects(params?: SearchParams): Promise<ProjectsResponse> {
    const queryParams = new URLSearchParams()

    if (params?.search) queryParams.append("search", params.search)
    if (params?.zoningCode) queryParams.append("zoningCode", params.zoningCode)
    if (params?.zoneType) queryParams.append("zoneType", params.zoneType)
    if (params?.page) queryParams.append("page", params.page.toString())
    if (params?.limit) queryParams.append("limit", params.limit.toString())

    const query = queryParams.toString()
    const endpoint = `/api/projects${query ? `?${query}` : ""}`

    return this.request<ProjectsResponse>(endpoint)
  }

  // Get single project by ID
  async getProject(id: string): Promise<Project> {
    return this.request<Project>(`/api/projects/${id}`)
  }

  // Create new project
  async createProject(data: Omit<Project, "id" | "createdAt" | "updatedAt">): Promise<Project> {
    return this.request<Project>("/api/projects", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Update existing project
  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    return this.request<Project>(`/api/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  // Delete project
  async deleteProject(id: string): Promise<void> {
    return this.request<void>(`/api/projects/${id}`, {
      method: "DELETE",
    })
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
