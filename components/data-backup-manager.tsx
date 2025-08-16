"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useDataBackup } from "@/hooks/use-data-backup"
import { Download, Database, Calendar, FileText, AlertTriangle } from "lucide-react"

export function DataBackupManager() {
  const { loading, progress, exportBackupAsJSON, exportBackupAsCSV, getBackupStats } = useDataBackup()
  const [stats, setStats] = useState({
    patients: 0,
    medicines: 0,
    prescriptions: 0,
    lastBackup: null as string | null,
  })

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    const backupStats = await getBackupStats()
    setStats(backupStats)
  }

  const handleJSONBackup = async () => {
    const success = await exportBackupAsJSON()
    if (success) {
      localStorage.setItem("lastBackupDate", new Date().toISOString())
      loadStats()
    }
  }

  const handleCSVBackup = async () => {
    const success = await exportBackupAsCSV()
    if (success) {
      localStorage.setItem("lastBackupDate", new Date().toISOString())
      loadStats()
    }
  }

  const getLastBackupText = () => {
    if (!stats.lastBackup) return "Never"
    const date = new Date(stats.lastBackup)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  const getBackupUrgency = () => {
    if (!stats.lastBackup) return "critical"
    const date = new Date(stats.lastBackup)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays > 30) return "critical"
    if (diffDays > 7) return "warning"
    return "good"
  }

  const urgency = getBackupUrgency()

  return (
    <div className="space-y-6">
      <Card className="stunning-glass border-violet-200/20">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-violet-500/10">
              <Database className="h-5 w-5 text-violet-600" />
            </div>
            <div>
              <CardTitle className="text-xl font-bold text-slate-800">Data Backup Manager</CardTitle>
              <CardDescription>Secure your medical data with regular backups</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Backup Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-blue-50 border border-blue-200">
              <div className="text-2xl font-bold text-blue-600">{stats.patients}</div>
              <div className="text-sm text-blue-700">Patients</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-green-50 border border-green-200">
              <div className="text-2xl font-bold text-green-600">{stats.medicines}</div>
              <div className="text-sm text-green-700">Medicines</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-purple-50 border border-purple-200">
              <div className="text-2xl font-bold text-purple-600">{stats.prescriptions}</div>
              <div className="text-sm text-purple-700">Prescriptions</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-center gap-2">
                <Calendar className="h-4 w-4 text-slate-600" />
                <Badge
                  variant={urgency === "critical" ? "destructive" : urgency === "warning" ? "secondary" : "default"}
                  className="text-xs"
                >
                  {getLastBackupText()}
                </Badge>
              </div>
              <div className="text-sm text-slate-700 mt-1">Last Backup</div>
            </div>
          </div>

          {/* Backup Urgency Alert */}
          {urgency === "critical" && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <div>
                <div className="font-medium text-red-800">Critical: Backup Required</div>
                <div className="text-sm text-red-700">
                  Your data hasn't been backed up recently. Create a backup now to protect your medical records.
                </div>
              </div>
            </div>
          )}

          {urgency === "warning" && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-yellow-50 border border-yellow-200">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <div className="font-medium text-yellow-800">Backup Recommended</div>
                <div className="text-sm text-yellow-700">
                  Consider creating a backup to ensure your recent data changes are protected.
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Backup Actions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-800">Create Backup</h3>

            {loading && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Creating backup...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-slate-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-600" />
                    <CardTitle className="text-base">JSON Backup</CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    Complete backup in JSON format. Best for data restoration and system migration.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleJSONBackup}
                    disabled={loading}
                    className="w-full bg-transparent"
                    variant="outline"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export JSON
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-slate-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-slate-600" />
                    <CardTitle className="text-base">CSV Backup</CardTitle>
                  </div>
                  <CardDescription className="text-sm">
                    Export data as CSV files. Perfect for analysis, reporting, and external systems.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={handleCSVBackup}
                    disabled={loading}
                    className="w-full bg-transparent"
                    variant="outline"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator />

          {/* Backup Best Practices */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-slate-800">Backup Best Practices</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
              <div className="space-y-2">
                <div className="font-medium text-slate-700">Frequency</div>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Daily backups for active clinics</li>
                  <li>Weekly backups minimum</li>
                  <li>Before major system updates</li>
                </ul>
              </div>
              <div className="space-y-2">
                <div className="font-medium text-slate-700">Storage</div>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Store backups in multiple locations</li>
                  <li>Use cloud storage for redundancy</li>
                  <li>Keep backups for at least 1 year</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
