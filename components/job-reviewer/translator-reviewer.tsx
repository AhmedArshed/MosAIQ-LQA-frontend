"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  ChevronLeft, 
  ChevronRight, 
  Check, 
  X, 
  Edit3, 
  Eye, 
  EyeOff,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  FileText,
  Database,
  ArrowLeft,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  UserCheck
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

interface TranslatorSegment {
  segmentId: string
  source: string
  target: string
  editedTarget: string
  rationale: string
  errors: Array<{
    category: string
    severity: string
  }>
  tb_matches: Array<{
    src: string
    trg: string
    score: number
  }>
}

interface TranslatorReviewerProps {
  jobId: string
  jobName: string
  fileName: string
}

// Mock data - replace with actual API calls
const mockTranslatorData: TranslatorSegment[] = [
  {
    segmentId: "1",
    source: "Agilent InfinityLab LC Solutions provide the broadest range of liquid chromatography options for any application and budget.",
    target: "Les solutions série LC Agilent InfinityLab offrent la plus large gamme d'options de chromatographie en phase liquide pour toutes les applications et tous les budgets.",
    editedTarget: "Les solutions LC Agilent InfinityLab offrent la plus large gamme d'options de chromatographie en phase liquide pour toutes les applications et tous les budgets.",
    rationale: "Error 1: The word \"série\" (series) was added without corresponding text in the source. This introduces information not present in the original text.",
    errors: [{ category: "Accuracy - Addition", severity: "Minor" }],
    tb_matches: [
      { src: "liquid", trg: "liquide", score: 100 },
      { src: "range", trg: "gamme", score: 100 },
      { src: "application", trg: "application", score: 100 },
      { src: "LC", trg: "chromatographie en phase liquide", score: 100 }
    ]
  },
  {
    segmentId: "2",
    source: "With over 50 years of expertise in LC, you can trust the reliability of our instruments—consistently top-rated by your peers.",
    target: "Avec plus de 50 ans d'expertise en matière de LC, vous pouvez compter sur la fiabilité de nos instruments, qui sont toujours les mieux notés par vos pairs.",
    editedTarget: "Avec plus de 50 ans d'expertise en matière de chromatographie en phase liquide, vous pouvez compter sur la fiabilité de nos instruments, qui sont toujours les mieux notés par vos pairs.",
    rationale: "Error 1: The abbreviation \"LC\" should be expanded to \"chromatographie en phase liquide\" as specified in the TB matches for consistency.",
    errors: [{ category: "Terminology - Term omission", severity: "Minor" }],
    tb_matches: [
      { src: "in", trg: "pouce", score: 100 },
      { src: "LC", trg: "chromatographie en phase liquide", score: 100 }
    ]
  },
  {
    segmentId: "3",
    source: "The chromatographic analysis was performed at room temperature using standard protocols.",
    target: "L'analyse chromatographique a été effectuée à température ambiante en utilisant des protocoles standard.",
    editedTarget: "L'analyse chromatographique a été effectuée à température ambiante en utilisant des protocoles standard.",
    rationale: "No changes required. The translation is accurate and follows proper French scientific terminology.",
    errors: [],
    tb_matches: [
      { src: "chromatographic analysis", trg: "analyse chromatographique", score: 100 },
      { src: "room temperature", trg: "température ambiante", score: 100 },
      { src: "standard protocols", trg: "protocoles standard", score: 100 }
    ]
  },
  {
    segmentId: "4",
    source: "Results were analyzed using statistical software and validated through peer review.",
    target: "Les résultats ont été analysés en utilisant un logiciel statistique et validés par examen par les pairs.",
    editedTarget: "Les résultats ont été analysés à l'aide d'un logiciel statistique et validés par examen par les pairs.",
    rationale: "Error 1: \"à l'aide de\" is more formal and appropriate than \"en utilisant\" in this scientific context.",
    errors: [{ category: "Style - Register", severity: "Minor" }],
    tb_matches: [
      { src: "results", trg: "résultats", score: 100 },
      { src: "statistical software", trg: "logiciel statistique", score: 100 },
      { src: "peer review", trg: "examen par les pairs", score: 100 }
    ]
  }
]

const mockCorpusData = [
  ["ID", "Source", "Target"],
  ["1", "Agilent InfinityLab LC Solutions provide the broadest range of liquid chromatography options for any application and budget.", "Les solutions série LC Agilent InfinityLab offrent la plus large gamme d'options de chromatographie en phase liquide pour toutes les applications et tous les budgets."],
  ["2", "With over 50 years of expertise in LC, you can trust the reliability of our instruments—consistently top-rated by your peers.", "Avec plus de 50 ans d'expertise en matière de LC, vous pouvez compter sur la fiabilité de nos instruments, qui sont toujours les mieux notés par vos pairs."],
  ["3", "The chromatographic analysis was performed at room temperature using standard protocols.", "L'analyse chromatographique a été effectuée à température ambiante en utilisant des protocoles standard."],
  ["4", "Results were analyzed using statistical software and validated through peer review.", "Les résultats ont été analysés en utilisant un logiciel statistique et validés par examen par les pairs."]
]



export function TranslatorReviewer({ jobId, jobName, fileName }: TranslatorReviewerProps) {
  const router = useRouter()
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0)
  const [isEditMode, setIsEditMode] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [showContextDialog, setShowContextDialog] = useState(false)
  const [showTbMatchesDialog, setShowTbMatchesDialog] = useState(false)
  const [showContextDrawer, setShowContextDrawer] = useState(false)
  const [showTbMatchesDrawer, setShowTbMatchesDrawer] = useState(false)
  const [trackChanges, setTrackChanges] = useState(true)
  const [editedTarget, setEditedTarget] = useState("")
  const [editedRationale, setEditedRationale] = useState("")
  const [errors, setErrors] = useState<Array<{ category: string; severity: string }>>([])
  const [sourceFilter, setSourceFilter] = useState("")
  const [targetFilter, setTargetFilter] = useState("")

  const currentSegment = mockTranslatorData[currentSegmentIndex]

  // Filter context data based on search terms
  const filteredContextData = mockCorpusData.slice(1).filter((row) => {
    const [id, source, target] = row
    const sourceMatch = source.toLowerCase().includes(sourceFilter.toLowerCase())
    const targetMatch = target.toLowerCase().includes(targetFilter.toLowerCase())
    return sourceMatch && targetMatch
  })

  // Mock TB matches data for the current segment
  const currentTbMatches = [
    { source: "method", target: "méthode" },
    { source: "HPLC method", target: "méthode HPLC" },
    { source: "method transfer", target: "transposition de méthode" },
    { source: "chromatography", target: "chromatographie" },
    { source: "analysis", target: "analyse" }
  ]

  useEffect(() => {
    if (currentSegment) {
      setEditedTarget(currentSegment.editedTarget)
      setEditedRationale(currentSegment.rationale)
      setErrors([...currentSegment.errors])
      setTrackChanges(true) // Reset track changes to enabled when switching segments
    }
  }, [currentSegmentIndex, currentSegment])

  const handleAccept = () => {
    console.log('Accepted segment:', currentSegment?.segmentId)
    if (currentSegmentIndex < mockTranslatorData.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleReject = () => {
    console.log('Rejected segment:', currentSegment?.segmentId)
    if (currentSegmentIndex < mockTranslatorData.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleEdit = () => {
    setIsEditMode(true)
    setHasChanges(false)
  }

  const handleSubmit = () => {
    console.log('Submitted changes for segment:', currentSegment?.segmentId)
    setIsEditMode(false)
    setHasChanges(false)
    if (currentSegmentIndex < mockTranslatorData.length - 1) {
      setCurrentSegmentIndex(prev => prev + 1)
    }
  }

  const handleCancel = () => {
    setIsEditMode(false)
    setHasChanges(false)
    if (currentSegment) {
      setEditedTarget(currentSegment.editedTarget)
      setEditedRationale(currentSegment.rationale)
      setErrors([...currentSegment.errors])
    }
  }

  const addError = () => {
    if (errors.length < 3) {
      setErrors([...errors, { category: "Accuracy - Mistranslation", severity: "Minor" }])
      setHasChanges(true)
    }
  }

  const removeError = (index: number) => {
    setErrors(errors.filter((_, i) => i !== index))
    setHasChanges(true)
  }

  const updateError = (index: number, field: 'category' | 'severity', value: string) => {
    const newErrors = [...errors]
    newErrors[index] = { ...newErrors[index], [field]: value }
    setErrors(newErrors)
    setHasChanges(true)
  }

  const errorCategories = {
    "Accuracy": ["Mistranslation", "Omission", "Addition"],
    "Terminology": ["Term inconsistency", "Term omission"],
    "Grammar": ["Syntax", "Morphology"],
    "Style": ["Tone/register", "Redundancy", "Ambiguity"],
    "Locale Conventions": ["Punctuation", "Date format", "Time format", "Number format"],
    "Formatting": ["Placeholder mismatch", "Tag mismatch"]
  }

  const severityLevels = ["Neutral", "Minor", "Major", "Critical"]

  const generateWordLevelDiff = (original: string, modified: string) => {
    if (!trackChanges || original === modified) {
      return modified
    }

    // Split into words while preserving spaces and punctuation
    const originalWords = original.split(/(\s+)/)
    const modifiedWords = modified.split(/(\s+)/)
    
    let result = []
    let i = 0, j = 0
    
    while (i < originalWords.length || j < modifiedWords.length) {
      if (i < originalWords.length && j < modifiedWords.length && originalWords[i] === modifiedWords[j]) {
        // Words match, add as-is
        result.push(originalWords[i])
        i++
        j++
      } else {
        // Words don't match, show changes
        if (i < originalWords.length) {
          // Word was removed from original
          result.push(`<span class="bg-red-100 text-red-600 line-through px-1 rounded" title="Removed word">${originalWords[i]}</span>`)
          i++
        }
        if (j < modifiedWords.length) {
          // Word was added in modified
          result.push(`<span class="bg-green-100 text-green-800 px-1 rounded font-medium" title="Added word">${modifiedWords[j]}</span>`)
          j++
        }
      }
    }
    
    return result.join('')
  }



  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          if (currentSegmentIndex > 0) {
            setCurrentSegmentIndex(prev => prev - 1)
          }
          break
        case 'ArrowRight':
          e.preventDefault()
          if (currentSegmentIndex < mockTranslatorData.length - 1) {
            setCurrentSegmentIndex(prev => prev + 1)
          }
          break
        case 'a':
        case 'A':
          if (!isEditMode) {
            e.preventDefault()
            handleAccept()
          }
          break
        case 'r':
        case 'R':
          if (!isEditMode) {
            e.preventDefault()
            handleReject()
          }
          break
        case 'e':
        case 'E':
          if (!isEditMode) {
            e.preventDefault()
            handleEdit()
          }
          break
        case 'Enter':
          if (isEditMode && e.ctrlKey && hasChanges) {
            e.preventDefault()
            handleSubmit()
          }
          break
        case 'Escape':
          if (isEditMode) {
            e.preventDefault()
            handleCancel()
          }
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [currentSegmentIndex, isEditMode, hasChanges])

  if (!currentSegment) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  return (
    <TooltipProvider>
      <div className="h-screen w-screen bg-gray-50 flex overflow-hidden">
        {/* Side Drawer for Full Context */}
        <div className={`fixed left-0 top-0 h-full bg-white shadow-2xl transition-transform duration-300 ease-in-out z-50 border-r-2 border-green-600 ${
          showContextDrawer ? 'translate-x-0' : '-translate-x-full'
        }`} style={{ width: '550px', top: '52px', height: 'calc(100vh - 52px)' }}>
          <div className="flex flex-col h-full">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900">Full Context</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowContextDrawer(false)}
                className="h-8 w-8 p-0"
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </div>



            {/* Context Table */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200 w-12">ID</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Source</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b border-gray-200">Target</th>
                    </tr>
                    <tr className="bg-gray-50">
                      <th className="px-2 py-2 border-b border-gray-200"></th>
                      <th className="px-2 py-2 border-b border-gray-200">
                        <div className="relative">
                          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Filter source..."
                            value={sourceFilter}
                            onChange={(e) => setSourceFilter(e.target.value)}
                            className="w-full pl-7 pr-2 py-1 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 placeholder:font-light"
                          />
                        </div>
                      </th>
                      <th className="px-2 py-2 border-b border-gray-200">
                        <div className="relative">
                          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Filter target..."
                            value={targetFilter}
                            onChange={(e) => setTargetFilter(e.target.value)}
                            className="w-full pl-7 pr-2 py-1 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 placeholder:font-light"
                          />
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredContextData.map((row, index) => {
                      const [id, source, target] = row
                      const isActive = id === currentSegment.segmentId
                      return (
                        <tr
                          key={id}
                          className={`cursor-pointer transition-colors duration-150 ${
                            isActive 
                              ? 'bg-blue-50 border-l-4 border-l-blue-500' 
                              : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                          } hover:bg-gray-100`}
                          onClick={() => {
                            const segmentIndex = mockTranslatorData.findIndex(seg => seg.segmentId === id)
                            if (segmentIndex !== -1) {
                              setCurrentSegmentIndex(segmentIndex)
                            }
                          }}
                        >
                          <td className={`px-3 py-3 text-sm font-mono text-gray-900`}>
                            {id}
                          </td>
                          <td className={`px-4 py-3 text-sm text-gray-900`}>
                            <div className="break-words leading-relaxed">
                              {source}
                            </div>
                          </td>
                          <td className={`px-4 py-3 text-sm text-gray-900`}>
                            <div className="break-words leading-relaxed">
                              {target}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* TB Matches Side Drawer */}
        <div className={`fixed right-0 top-0 h-full bg-white shadow-2xl transition-transform duration-300 ease-in-out z-50 border-l-2 border-green-600 ${
          showTbMatchesDrawer ? 'translate-x-0' : 'translate-x-full'
        }`} style={{ width: '400px', top: '52px', height: 'calc(100vh - 52px)' }}>
          <div className="flex flex-col h-full">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-800">TB Matches</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTbMatchesDrawer(false)}
                className="h-8 w-8 p-0"
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </div>

            {/* TB Matches Table */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase tracking-wider border-b border-gray-300">Source Term</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-800 uppercase tracking-wider border-b border-gray-300">Target Term</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-300">
                    {currentTbMatches.length > 0 ? (
                      currentTbMatches.map((match, index) => (
                        <tr
                          key={index}
                          className={`transition-colors duration-150 border-b border-gray-200 ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                          } hover:bg-gray-100`}
                        >
                          <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                            <div className="break-words leading-relaxed">
                              {match.source}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            <div className="break-words leading-relaxed">
                              {match.target}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="px-4 py-8 text-center text-gray-500">
                          <div className="flex flex-col items-center gap-2">
                            <Database className="h-8 w-8 text-gray-300" />
                            <span>No term base matches found for this segment.</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          showContextDrawer ? 'ml-0' : 'ml-0'
        }`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg flex-shrink-0">
          <div className="max-w-full mx-auto px-2 py-2">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.close()}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Close
              </Button>
              
              <div className="flex items-center gap-3">
                <span className="text-sm opacity-90">{fileName}</span>
                <Badge variant="secondary" className="bg-white/20 text-white">
                  Segment {currentSegment.segmentId}
                </Badge>
                <span className="text-sm opacity-80">
                  ({currentSegmentIndex + 1} of {mockTranslatorData.length})
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentSegmentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentSegmentIndex === 0}
                  className="text-white hover:bg-white/20"
                  title="Previous (←)"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentSegmentIndex(prev => Math.min(mockTranslatorData.length - 1, prev + 1))}
                  disabled={currentSegmentIndex === mockTranslatorData.length - 1}
                  className="text-white hover:bg-white/20"
                  title="Next (→)"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-2 overflow-hidden">
          <div className="max-w-full mx-auto h-full flex flex-col space-y-3 px-2">
            {/* Context and TB Match Buttons */}
            <div className="flex items-center justify-between flex-shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowContextDrawer(!showContextDrawer)}
                className="flex items-center gap-2 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-800"
              >
                {showContextDrawer ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                Full Context
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTbMatchesDrawer(!showTbMatchesDrawer)}
                className="flex items-center gap-2 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 hover:text-slate-800"
              >
                {showTbMatchesDrawer ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                TB Matches
              </Button>
            </div>

            <div className="grid grid-cols-4 gap-3 flex-1 min-h-0">
              {/* Left Column - Source and Target */}
              <div className="col-span-3 space-y-3 overflow-hidden">
                {/* Source and Target */}
                <div className="grid grid-cols-2 gap-3">
                  <Card className="flex flex-col">
                    <CardHeader className="pb-3 flex-shrink-0">
                      <CardTitle className="text-lg">Source</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden">
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
                        {currentSegment.source}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col">
                    <CardHeader className="pb-3 flex-shrink-0">
                      <CardTitle className="text-lg">Target</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden">
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
                        {currentSegment.target}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Edited Target and Rationale */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="flex flex-col">
                    <CardHeader className="pb-3 flex-shrink-0">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Edited Target</CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">Track Changes</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setTrackChanges(!trackChanges)}
                            className="h-6 w-6 p-0"
                          >
                            {trackChanges ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden">
                      {isEditMode ? (
                        <textarea
                          value={editedTarget}
                          onChange={(e) => {
                            setEditedTarget(e.target.value)
                            setHasChanges(true)
                          }}
                          className="w-full bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent overflow-y-auto"
                          placeholder="Edit the target text..."
                        />
                      ) : (
                        <div 
                          className="bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto"
                          dangerouslySetInnerHTML={{ 
                            __html: generateWordLevelDiff(currentSegment.target, editedTarget) 
                          }}
                        />
                      )}
                    </CardContent>
                  </Card>

                  <Card className="flex flex-col">
                    <CardHeader className="pb-3 flex-shrink-0">
                      <CardTitle className="text-lg">Rationale</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 overflow-hidden">
                      {isEditMode ? (
                        <textarea
                          value={editedRationale}
                          onChange={(e) => {
                            setEditedRationale(e.target.value)
                            setHasChanges(true)
                          }}
                          className="w-full bg-white border border-gray-300 rounded-lg p-4 h-full text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent overflow-y-auto"
                          placeholder="Edit the rationale..."
                        />
                      ) : (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-full text-sm leading-relaxed overflow-y-auto">
                          {editedRationale}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Right Column - Errors Section */}
              <div className="col-span-1">
                <Card className="h-full flex flex-col">
                  <CardHeader className="pb-3 flex-shrink-0">
                    <CardTitle className="text-lg">Errors</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto">
                    <div className="space-y-3">
                      {errors.map((error, index) => (
                        <div key={index} className="flex flex-col gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                              ERROR {index + 1}
                            </Badge>
                            {isEditMode && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeError(index)}
                                className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                          <select
                            value={error.category}
                            onChange={(e) => updateError(index, 'category', e.target.value)}
                            disabled={!isEditMode}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-white disabled:bg-gray-100"
                          >
                            {Object.entries(errorCategories).map(([mainCat, subCats]) => (
                              <optgroup key={mainCat} label={mainCat}>
                                {subCats.map(subCat => (
                                  <option key={subCat} value={`${mainCat} - ${subCat}`}>
                                    {subCat}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          <select
                            value={error.severity}
                            onChange={(e) => updateError(index, 'severity', e.target.value)}
                            disabled={!isEditMode}
                            className="w-full px-3 py-2 border border-gray-300 rounded text-sm bg-white disabled:bg-gray-100"
                          >
                            {severityLevels.map(level => (
                              <option key={level} value={level}>{level}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                      {isEditMode && errors.length < 3 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={addError}
                          className="w-full border-dashed border-gray-300 text-gray-600 hover:text-gray-800"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Error
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-4 py-4 flex-shrink-0">
              {isEditMode ? (
                <>
                                      <Button
                      variant="outline"
                      size="lg"
                      onClick={handleCancel}
                      className="flex items-center gap-3 px-8 py-4 text-gray-700 bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300 hover:text-gray-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
                    >
                      <RotateCcw className="h-5 w-5" />
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={!hasChanges}
                      className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                      size="lg"
                    >
                      <Save className="h-5 w-5" />
                      Submit Changes
                    </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleReject}
                    className="flex items-center gap-3 px-8 py-4 text-red-700 bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-300 hover:text-red-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
                    title="Reject (R)"
                  >
                    <X className="h-5 w-5" />
                    Reject
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleEdit}
                    className="flex items-center gap-3 px-8 py-4 text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100 hover:border-amber-300 hover:text-amber-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
                    title="Edit (E)"
                  >
                    <Pencil className="h-5 w-5" />
                    Edit
                  </Button>
                  <Button
                    onClick={handleAccept}
                    className="flex items-center gap-3 bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 hover:border-green-300 hover:text-green-800 px-8 py-4 font-semibold transition-all duration-200 shadow-sm hover:shadow-md"
                    size="lg"
                    title="Accept (A)"
                  >
                    <Check className="h-5 w-5" />
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => window.open(`/translator/${jobId}`, '_blank', 'width=1400,height=900,scrollbars=no,resizable=yes')}
                    className="flex items-center gap-3 px-8 py-4 text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300 hover:text-blue-800 transition-all duration-200 shadow-sm hover:shadow-md font-semibold"
                    title="Translator View (T)"
                  >
                    <UserCheck className="h-5 w-5" />
                    Translator View
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
        </div>

        {/* Context Dialog */}
        <Dialog open={showContextDialog} onOpenChange={setShowContextDialog}>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>Full Context</DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[60vh]">
              <div className="space-y-3">
                {mockCorpusData.slice(1).map((row, index) => (
                  <Card key={index} className={`${row[0] === currentSegment.segmentId ? 'ring-2 ring-green-500' : ''}`}>
                    <CardContent className="p-3">
                      <div className="text-xs font-mono text-gray-500 mb-2">ID: {row[0]}</div>
                      <div className="text-sm font-medium mb-2">{row[1]}</div>
                      <div className="text-sm text-gray-600">{row[2]}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* TB Matches Dialog */}
        <Dialog open={showTbMatchesDialog} onOpenChange={setShowTbMatchesDialog}>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>TB Matches</DialogTitle>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[60vh]">
              {currentSegment.tb_matches.length > 0 ? (
                <div className="space-y-3">
                  {currentSegment.tb_matches.map((match, index) => (
                    <Card key={index}>
                      <CardContent className="p-3">
                        <div className="text-sm font-medium mb-1">{match.src}</div>
                        <div className="text-sm text-gray-600 mb-2">{match.trg}</div>
                        <Badge variant="secondary" className="text-xs">
                          Score: {match.score}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  No TB matches for this segment
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}
