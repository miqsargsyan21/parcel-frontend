"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Plus, Pencil, Trash2, MapPin, Search, Filter, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { apiClient, type Project } from "@/lib/api-client"
import { Textarea } from "@/components/ui/textarea"

export function ProjectsManager() {
  const { toast } = useToast()
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterZoneType, setFilterZoneType] = useState<string>("all")
  const [filterZoningCode, setFilterZoningCode] = useState<string>("all")

  const [formData, setFormData] = useState({
    projectName: "",
    address: "",
    city: "",
    state: "CA",
    postalCode: "",
    zoningCode: "",
    zoneType: "",
    parcelNumber: "",
    notes: "",
  })

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setIsLoading(true)
      const response = await apiClient.getProjects({ limit: 1000 })
      // Convert date strings to Date objects
      const projectsWithDates = response.data.map((p) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
      }))
      setProjects(projectsWithDates)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load projects. Please check if the backend server is running.",
        variant: "destructive",
      })
      console.error("[v0] Failed to fetch projects:", error)
    } finally {
      setIsLoading(false)
    }
  }

  // Get unique zone types and zoning codes for filters
  const zoneTypes = useMemo(() => {
    const types = new Set(projects.map((p) => p.zoneType))
    return Array.from(types).sort()
  }, [projects])

  const zoningCodes = useMemo(() => {
    const codes = new Set(projects.map((p) => p.zoningCode))
    return Array.from(codes).sort()
  }, [projects])

  // Filter and search projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        searchTerm === "" ||
        project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.parcelNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.zoningCode.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesZoneType = filterZoneType === "all" || project.zoneType === filterZoneType
      const matchesZoningCode = filterZoningCode === "all" || project.zoningCode === filterZoningCode

      return matchesSearch && matchesZoneType && matchesZoningCode
    })
  }, [projects, searchTerm, filterZoneType, filterZoningCode])

  const resetForm = () => {
    setFormData({
      projectName: "",
      address: "",
      city: "",
      state: "CA",
      postalCode: "",
      zoningCode: "",
      zoneType: "",
      parcelNumber: "",
      notes: "",
    })
    setEditingProject(null)
  }

  const handleOpenDialog = (project?: Project) => {
    if (project) {
      setEditingProject(project)
      setFormData({
        projectName: project.projectName,
        address: project.address,
        city: project.city,
        state: project.state,
        postalCode: project.postalCode,
        zoningCode: project.zoningCode,
        zoneType: project.zoneType,
        parcelNumber: project.parcelNumber,
        notes: project.notes,
      })
    } else {
      resetForm()
    }
    setIsDialogOpen(true)
  }

  const handleSaveProject = async () => {
    if (!formData.projectName || !formData.address || !formData.zoningCode || !formData.zoneType) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      setIsSaving(true)

      if (editingProject) {
        // Update existing project via API
        const updated = await apiClient.updateProject(editingProject.id, formData)
        setProjects((prev) =>
          prev.map((p) =>
            p.id === editingProject.id
              ? { ...updated, createdAt: new Date(updated.createdAt), updatedAt: new Date(updated.updatedAt) }
              : p,
          ),
        )
        toast({
          title: "Success",
          description: "Project updated successfully",
        })
      } else {
        // Create new project via API
        const newProject = await apiClient.createProject({
          ...formData,
          areaSqM: 0,
          latitude: 34.0522,
          longitude: -118.2437,
        })
        setProjects((prev) => [
          { ...newProject, createdAt: new Date(newProject.createdAt), updatedAt: new Date(newProject.updatedAt) },
          ...prev,
        ])
        toast({
          title: "Success",
          description: "Project created successfully",
        })
      }

      setIsDialogOpen(false)
      resetForm()
    } catch (error) {
      toast({
        title: "Error",
        description: editingProject ? "Failed to update project" : "Failed to create project",
        variant: "destructive",
      })
      console.error("[v0] Failed to save project:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteProject = async (id: string) => {
    try {
      await apiClient.deleteProject(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
      toast({
        title: "Success",
        description: "Project deleted successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete project",
        variant: "destructive",
      })
      console.error("[v0] Failed to delete project:", error)
    }
  }

  const getZoneTypeColor = (zoneType: string) => {
    const colors: Record<string, string> = {
      Commercial: "bg-blue-500/10 text-blue-600 border-blue-200",
      Residential: "bg-green-500/10 text-green-600 border-green-200",
      Industrial: "bg-orange-500/10 text-orange-600 border-orange-200",
      "Mixed Use": "bg-purple-500/10 text-purple-600 border-purple-200",
      "Open Space": "bg-teal-500/10 text-teal-600 border-teal-200",
    }
    return colors[zoneType] || "bg-gray-500/10 text-gray-600 border-gray-200"
  }

  return (
    <Card className="mx-auto max-w-7xl">
      <CardHeader>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Projects Manager</CardTitle>
            <CardDescription>
              {isLoading
                ? "Loading projects..."
                : `Manage ${projects.length} parcel projects with search and filtering`}
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} disabled={isLoading}>
                <Plus className="mr-2 h-4 w-4" />
                Add Project
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingProject ? "Edit Project" : "Add New Project"}</DialogTitle>
                <DialogDescription>
                  {editingProject ? "Update the project details" : "Enter the details for your new parcel project"}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                {/* Existing form fields */}
                <div className="grid gap-2">
                  <Label htmlFor="projectName">Project Name *</Label>
                  <Input
                    id="projectName"
                    value={formData.projectName}
                    onChange={(e) => setFormData((prev) => ({ ...prev, projectName: e.target.value }))}
                    placeholder="Downtown Development"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Address *</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
                    placeholder="123 Main St"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                      placeholder="Los Angeles"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      value={formData.postalCode}
                      onChange={(e) => setFormData((prev) => ({ ...prev, postalCode: e.target.value }))}
                      placeholder="90012"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="parcelNumber">Parcel Number</Label>
                  <Input
                    id="parcelNumber"
                    value={formData.parcelNumber}
                    onChange={(e) => setFormData((prev) => ({ ...prev, parcelNumber: e.target.value }))}
                    placeholder="5234-001-023"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="zoningCode">Zoning Code *</Label>
                    <Input
                      id="zoningCode"
                      value={formData.zoningCode}
                      onChange={(e) => setFormData((prev) => ({ ...prev, zoningCode: e.target.value }))}
                      placeholder="C2, R3, M1, etc."
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="zoneType">Zone Type *</Label>
                    <Select
                      value={formData.zoneType}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, zoneType: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Commercial">Commercial</SelectItem>
                        <SelectItem value="Residential">Residential</SelectItem>
                        <SelectItem value="Industrial">Industrial</SelectItem>
                        <SelectItem value="Mixed Use">Mixed Use</SelectItem>
                        <SelectItem value="Open Space">Open Space</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Additional project information..."
                    rows={3}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSaving}>
                  Cancel
                </Button>
                <Button onClick={handleSaveProject} disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingProject ? "Update" : "Create"} Project
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {/* Existing search and filters */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, address, city, parcel number, or zoning code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
              disabled={isLoading}
            />
          </div>
          <div className="flex gap-2">
            <Select value={filterZoneType} onValueChange={setFilterZoneType} disabled={isLoading}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Zone Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zone Types</SelectItem>
                {zoneTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterZoningCode} onValueChange={setFilterZoningCode} disabled={isLoading}>
              <SelectTrigger className="w-[180px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Zoning Code" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Zoning Codes</SelectItem>
                {zoningCodes.map((code) => (
                  <SelectItem key={code} value={code}>
                    {code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mb-4 text-sm text-muted-foreground">
          Showing {filteredProjects.length} of {projects.length} projects
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project Name</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Parcel Number</TableHead>
                <TableHead>Zoning Code</TableHead>
                <TableHead>Zone Type</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                    <p className="text-muted-foreground">Loading projects...</p>
                  </TableCell>
                </TableRow>
              ) : filteredProjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                    No projects found.{" "}
                    {searchTerm || filterZoneType !== "all" || filterZoningCode !== "all"
                      ? "Try adjusting your search or filters."
                      : "Add your first project to get started."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredProjects.map((project) => (
                  <TableRow key={project.id}>
                    <TableCell className="font-medium">{project.projectName}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm">
                          {project.address}, {project.city}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="rounded bg-muted px-2 py-1 text-xs">{project.parcelNumber}</code>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{project.zoningCode}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getZoneTypeColor(project.zoneType)}>
                        {project.zoneType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {project.updatedAt.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(project)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteProject(project.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
