"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ChevronLeft, ChevronRight, FileText, Upload, Database, Palette, Bot, FolderOpen } from "lucide-react"
import { JobDetailsStep } from "./components/job-creation/job-details-step"
import { FileUploadStep } from "./components/job-creation/file-upload-step"
import { TermBaseStep } from "./components/job-creation/term-base-step"
import { StyleGuideStep } from "./components/job-creation/style-guide-step"
import { ChooseModelsStep } from "./components/job-creation/choose-models-step"
import { AdvancedSettingsStep } from "./components/job-creation/advanced-settings-step"
import { StepNavigation } from "./components/job-creation/step-navigation"
import { useRouter } from 'next/navigation'
import { Badge } from "@/components/ui/badge"
import { createJob } from "@/services/jobService"

interface JobCreationFlowProps {
  project: {
    id: number
    project_name: string
    client: string
  }
  onBack: () => void
  onSubmit: (data: any) => void
}

export function JobCreationFlow({ project, onBack, onSubmit }: JobCreationFlowProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const router = useRouter()

  const [formData, setFormData] = useState({
    // Step 1: Job Details (now includes file upload)
    jobName: "",
    sourceLanguage: "",
    targetLanguage: "",
    file: null,
    sourceColumn: "",
    targetColumn: "",
    includeHiddenRows: false,
    excludeLocked: false,
    headers: [],
    uploadedFileId: undefined,

    // Step 2: Term Base (removed file upload)
    termBase: {
      isActive: false,
      file: null,
      sourceHeader: "",
      targetHeader: "",
      fuzzyScore: 75,
      minimumFuzzyLength: 5,
      headers: [],
      selectedTemplate: "",
    },

    // Step 3: Style Guide
    styleGuide: {
      files: [],
      styleGuidePrompt: "",
      selectedTemplate: "",
      isGenerating: false,
    },

    // Step 4: Choose Models
    models: {
      agent1: {
        provider: "",
        model: "",
        temperature: 1,
        batchSize: 50,
      },
      agent2: {
        provider: "",
        model: "",
        temperature: 1,
        batchSize: 50,
      },
    },

    // Step 5: Advanced Settings
    advancedSettings: {
      // Placeholder for future advanced settings
    },
  })

  const steps = [
    {
      title: "Job Details",
      subtitle: "Basic job information & file upload",
      icon: FileText,
      component: JobDetailsStep,
    },
    {
      title: "Term Base",
      subtitle: "Configure terminology",
      icon: Database,
      component: TermBaseStep,
    },
    {
      title: "Style Guide",
      subtitle: "Define style requirements",
      icon: Palette,
      component: StyleGuideStep,
    },
    {
      title: "AI Processing",
      subtitle: "Configure AI agents",
      icon: Bot,
      component: ChooseModelsStep,
    },
    {
      title: "Workflow",
      subtitle: "Fine-tune AI settings",
      icon: Upload,
      component: AdvancedSettingsStep,
    },
  ]

  const isStepValid = (step: number) => {
    switch (step) {
      case 0:
        // Check if file upload, source language, and target language are filled
        const hasFile = formData.file !== null
        const hasLanguages = formData.sourceLanguage && formData.targetLanguage
        
        // If all three are filled, also check for job name
        if (hasFile && hasLanguages) {
          return formData.jobName.trim().length > 0
        }
        
        // Otherwise, just check the basic requirements
        return hasFile && hasLanguages
      case 1:
        if (!formData.termBase.isActive) return true
        return formData.termBase.file && formData.termBase.sourceHeader && formData.termBase.targetHeader
      case 2:
        return formData.styleGuide.styleGuidePrompt.trim().length > 0
      case 3:
        return (
          formData.models.agent1.provider &&
          formData.models.agent1.model &&
          formData.models.agent2.provider &&
          formData.models.agent2.model
        )
      case 4:
        // Advanced Settings step is always valid for now (empty)
        return true
      default:
        return false
    }
  }

  const submitStepOneForm = async () => {
    if (!isStepValid(0)) return

    try {
      setIsSubmitting(true)
      setSubmitError(null)

      // No API call - just move to next step
      setCurrentStep(currentStep + 1)
    } catch (error) {
      let userFriendlyMessage = "An unexpected error occurred. Please try again."

      if (error?.payload?.error?.details) {
        userFriendlyMessage = error.payload.error.details
      }

      setSubmitError(userFriendlyMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFinalSubmission = async () => {
    if (!isStepValid(currentStep)) return

    try {
      setIsSubmitting(true)
      setSubmitError(null)

      // Create job with all collected data
      const payload = {
        name: formData.jobName,
        source_language: formData.sourceLanguage,
        target_language: formData.targetLanguage,
        project: project.id,
      }

      const response = await createJob(payload)

      // Call the parent onSubmit with the created job data
      onSubmit({
        ...formData,
        jobId: response.id,
      })

    } catch (error) {
      let userFriendlyMessage = "An unexpected error occurred. Please try again."

      if (error?.payload?.error?.details) {
        userFriendlyMessage = error.payload.error.details
      }

      setSubmitError(userFriendlyMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleNext = async () => {
    console.log('Current step before next:', currentStep);
    console.log('Total steps:', steps.length);
    console.log('Is current step valid:', isStepValid(currentStep));
    
    if (currentStep === 0) {
      submitStepOneForm()
    } else if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
      console.log('Moving to step:', currentStep + 1);
    } else {
      // Final step - create job
      await handleFinalSubmission()
    }
  }

  const handleBack = () => {
    console.log('Current step before back:', currentStep);
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      console.log('Moving to step:', currentStep - 1);
    }
  }

  const updateFormData = (stepData: any) => {
    if (currentStep === 1) {
      setFormData({ ...formData, termBase: stepData })
    } else if (currentStep === 2) {
      setFormData({ ...formData, styleGuide: stepData })
    } else if (currentStep === 3) {
      setFormData({ ...formData, models: stepData })
    } else if (currentStep === 4) {
      setFormData({ ...formData, advancedSettings: stepData })
    } else {
      setFormData({ ...formData, ...stepData })
    }
  }

  const getStepData = () => {
    if (currentStep === 0) {
      return {
        jobName: formData.jobName,
        sourceLanguage: formData.sourceLanguage,
        targetLanguage: formData.targetLanguage,
        file: formData.file,
        sourceColumn: formData.sourceColumn,
        targetColumn: formData.targetColumn,
        includeHiddenRows: formData.includeHiddenRows,
        excludeLocked: formData.excludeLocked,
        headers: formData.headers,
        uploadedFileId: formData.uploadedFileId,
      }
    } else if (currentStep === 1) {
      return formData.termBase
    } else if (currentStep === 2) {
      return formData.styleGuide
    } else if (currentStep === 3) {
      return formData.models
    } else if (currentStep === 4) {
      return formData.advancedSettings
    } else {
      return formData
    }
  }

  const CurrentStepComponent = steps[currentStep]?.component || steps[0]?.component

  console.log('JobCreationFlow render:', { 
    currentStep, 
    totalSteps: steps.length, 
    currentStepTitle: steps[currentStep]?.title,
    projectName: project?.project_name 
  });

  // Safeguard: Ensure currentStep is within bounds
  const safeCurrentStep = Math.max(0, Math.min(currentStep, steps.length - 1));
  
  // If currentStep is out of bounds, reset to 0
  if (currentStep !== safeCurrentStep) {
    console.log('Resetting currentStep from', currentStep, 'to', safeCurrentStep);
    setCurrentStep(safeCurrentStep);
  }

  const handleStepClick = (stepIndex: number) => {
    console.log('Step clicked:', stepIndex, 'Current step:', currentStep);
    // Allow navigation to completed steps or current step
    if (stepIndex <= currentStep) {
      setCurrentStep(stepIndex);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <StepNavigation currentStep={safeCurrentStep} steps={steps} onStepClick={handleStepClick} />
      <div className="flex-1 flex flex-col">
        {/* Header with Breadcrumbs and Back Button */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push(`/projects/${project.id}`)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              
              {/* Breadcrumbs */}
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div 
                  className="flex items-center gap-1 hover:text-gray-700 cursor-pointer transition-colors"
                  onClick={() => router.push('/projects')}
                >
                  <FolderOpen className="w-3 h-3" />
                  <span>Projects</span>
                </div>
                <ChevronRight className="w-3 h-3" />
                <div 
                  className="flex items-center gap-1 text-gray-900 hover:text-[#35b083] cursor-pointer transition-colors"
                  onClick={() => router.push(`/projects/${project.id}`)}
                >
                  <span className="font-medium">{project.project_name}</span>
                </div>
                <ChevronRight className="w-3 h-3" />
                <div className="flex items-center gap-1 text-[#35b083]">
                  <span className="font-medium">Create Job</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                Step {currentStep + 1} of {steps.length}
              </Badge>
            </div>
          </div>
        </div>

        <main className="flex-1 p-6 overflow-auto">
          <div className="w-full">
            {submitError && (
              <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-6 shadow-sm">
                <ul className="mt-2 pl-4 list-disc text-sm text-red-700">
                  {Object.entries(submitError).map(([field, errors]: [string, any]) => (
                    <li key={field}>
                      <span className="font-semibold capitalize">{field.replace(/_/g, " ")}:</span>{" "}
                      {Array.isArray(errors) ? errors.join(", ") : String(errors)}
                      <span className="block text-gray-600 mt-1">
                        {field === "name" && "Please choose a different job name. Job names must be unique."}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Step Content */}
            <div className="mb-8">
              <CurrentStepComponent 
                data={getStepData()} 
                onChange={updateFormData}
                jobId={formData.jobId}
              />
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
                className="flex items-center gap-2 bg-white hover:bg-gray-50 h-10 px-4 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>

              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">
                  {currentStep + 1} of {steps.length} steps completed
                </span>
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid(currentStep) || isSubmitting}
                  className="bg-[#35b083] hover:bg-[#2d9970] flex items-center gap-2 h-10 px-6 rounded-lg transition-colors"
                >
                  {isSubmitting ? "Creating..." : currentStep === steps.length - 1 ? "Create Job" : "Next"}
                  {currentStep < steps.length - 1 && !isSubmitting && <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
