"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ChevronLeft, ChevronRight, FileText, Upload, Database, Palette, Bot, FolderOpen, Users } from "lucide-react"
import { JobDetailsStep } from "./components/job-creation/job-details-step"
import { FileUploadStep } from "./components/job-creation/file-upload-step"
import { TermBaseStep } from "./components/job-creation/term-base-step"
import { StyleGuideStep } from "./components/job-creation/style-guide-step"
import { WorkflowStep } from "./components/job-creation/humans-config-step"
import { ChooseModelsStep } from "./components/job-creation/choose-models-step"
import { StepNavigation } from "./components/job-creation/step-navigation"
import { useRouter } from 'next/navigation'
import { Badge } from "@/components/ui/badge"
import { createJob } from "@/services/jobService"
import { toast } from 'sonner'

interface JobCreationFlowProps {
  project: {
    id: number
    project_name: string
    client: {
      id: number
      user_info: {
        id: number
        email: string
        first_name: string
        last_name: string
      }
      industry: string
    }
    source_languages: Array<{ id: number; name: string; code: string }>
    target_languages: Array<{ id: number; name: string; code: string }>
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
    targetLanguage: [],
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
      selectedTermBase: "",
      termBaseId: undefined,
    },

    // Step 3: Style Guide
    styleGuide: {
      files: [],
      styleGuidePrompt: "",
      selectedTemplate: "",
      isGenerating: false,
    },

    // Step 4: Workflow
    humanConfig: {
      translator: "",
      reviewer: "",
      arbitrator: "",
    },

    // Step 5: Choose Models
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
      title: "Workflow",
      subtitle: "Assign translators & reviewers",
      icon: Users,
      component: WorkflowStep,
    },
    {
      title: "AI Configuration",
      subtitle: "Configure AI agents",
      icon: Bot,
      component: ChooseModelsStep,
    },
  ]

  const isStepValid = (step: number) => {
    switch (step) {
      case 0:
        // Check if file upload, source language, target language, and column mapping are filled
        const hasFile = formData.file !== null
        const hasLanguages = formData.sourceLanguage && formData.targetLanguage
        const hasColumnMapping = formData.sourceColumn && formData.targetColumn
        
        // If file and languages are filled, also check for job name and column mapping
        if (hasFile && hasLanguages) {
          return formData.jobName.trim().length > 0 && hasColumnMapping
        }
        
        // Otherwise, just check the basic requirements
        return hasFile && hasLanguages
      case 1:
        if (!formData.termBase.isActive) return true
        // Allow proceeding if either:
        // 1. A new file is uploaded with source/target headers, OR
        // 2. An existing termbase is selected
        const hasNewFile = formData.termBase.file && formData.termBase.sourceHeader && formData.termBase.targetHeader
        const hasExistingTermBase = formData.termBase.selectedTermBase && formData.termBase.selectedTermBase !== ""
        return hasNewFile || hasExistingTermBase
      case 2:
        // Valid if either a template is selected OR there's a style guide prompt
        const hasTemplate = !!formData.styleGuide.selectedTemplate
        const hasPrompt = formData.styleGuide.styleGuidePrompt.trim().length > 0
        console.log('Style Guide validation:', { hasTemplate, hasPrompt, selectedTemplate: formData.styleGuide.selectedTemplate, promptLength: formData.styleGuide.styleGuidePrompt.trim().length })
        return hasTemplate || hasPrompt
      case 3:
        return true // All workflow fields are optional
      case 4:
        return (
          formData.models.agent1.provider &&
          formData.models.agent1.model &&
          formData.models.agent2.provider &&
          formData.models.agent2.model
        )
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
    console.log('handleFinalSubmission called')
    console.log('Current step:', currentStep)
    console.log('Is step valid:', isStepValid(currentStep))
    
    if (!isStepValid(currentStep)) {
      console.log('Step validation failed')
      return
    }

    try {
      console.log('Starting job creation...')
      setIsSubmitting(true)
      setSubmitError(null)

      console.log('Form data for job creation:', formData)
      console.log('Source column:', formData.sourceColumn)
      console.log('Target column:', formData.targetColumn)
      console.log('Termbase data:', formData.termBase)
      console.log('Termbase ID from uploaded file:', formData.termBase.termBaseId)
      console.log('Selected termbase:', formData.termBase.selectedTermBase)
      
      // Create jobs for each target language
      const targetLanguages = Array.isArray(formData.targetLanguage) ? formData.targetLanguage : [formData.targetLanguage];
      
      for (const targetLangId of targetLanguages) {
        const payload = {
          job_name: formData.jobName,
          source_language_id: Number(formData.sourceLanguage),
          target_language_id: Number(targetLangId),
          source_column: formData.sourceColumn,
          target_column: formData.targetColumn,
          file_upload_id: formData.uploadedFileId || 0,
          ai1_provider_id: Number(formData.models.agent1.provider),
          ai1_model_id: Number(formData.models.agent1.model),
          ai2_provider_id: Number(formData.models.agent2.provider),
          ai2_model_id: Number(formData.models.agent2.model),
          project_id: project.id,
          // Optional fields
          ...(formData.termBase.selectedTemplate && { term_base_id: Number(formData.termBase.selectedTemplate) }),
          ...(formData.termBase.selectedTermBase && { term_base_id: Number(formData.termBase.selectedTermBase) }),
          ...(formData.termBase.termBaseId && { term_base_id: Number(formData.termBase.termBaseId) }),
          ...(formData.styleGuide.selectedTemplate && { style_guide_id: Number(formData.styleGuide.selectedTemplate) }),
          ...(formData.humanConfig.reviewer && { reviewer_id: Number(formData.humanConfig.reviewer) }),
          ...(formData.humanConfig.translator && { translator_id: Number(formData.humanConfig.translator) }),
          ...(formData.humanConfig.arbitrator && { arbitrator_id: Number(formData.humanConfig.arbitrator) }),
        }

        console.log('Creating job with payload:', payload)
        console.log('Termbase ID being sent:', payload.term_base_id)

        // Validate required fields
        const requiredFields = [
          'job_name', 'source_language_id', 'target_language_id', 
          'source_column', 'target_column', 'file_upload_id', 
          'ai1_provider_id', 'ai1_model_id', 'ai2_provider_id', 'ai2_model_id',
          'project_id'
        ]
        
        const missingFields = requiredFields.filter(field => !payload[field as keyof typeof payload])
        if (missingFields.length > 0) {
          console.log('Missing fields in payload:', missingFields)
          console.log('Current payload:', payload)
          throw new Error(`Missing required fields: ${missingFields.join(', ')}`)
        }

        // Additional validation for file upload
        if (!formData.uploadedFileId) {
          throw new Error('File upload ID is required. Please ensure a file has been uploaded.')
        }

        console.log('About to call createJob API...')
        const response = await createJob(payload)
        console.log('Job creation response:', response)
      }

      // Show success toast
      const jobCount = targetLanguages.length;
      const jobText = jobCount === 1 ? 'Job' : 'Jobs';
      toast.success(`${jobCount} ${jobText} "${formData.jobName}" created successfully!`)

      // Call the parent onSubmit with the created job data
      onSubmit({
        ...formData,
        jobCount: jobCount,
      })

    } catch (error) {
      console.error('Job creation error:', error)
      
      let userFriendlyMessage = "An unexpected error occurred. Please try again."

      // Check for duplicate job name error
      if (error?.message && error.message.includes('duplicate key value violates unique constraint "jobs_name_key"')) {
        userFriendlyMessage = `A job with the name "${formData.jobName}" already exists. Please choose a different name.`
      } else if (error?.message && error.message.includes('already exists')) {
        userFriendlyMessage = `A job with the name "${formData.jobName}" already exists. Please choose a different name.`
      } else if (error?.payload?.error?.details) {
        userFriendlyMessage = error.payload.error.details
      } else if (error?.message) {
        userFriendlyMessage = error.message
      } else if (typeof error === 'string') {
        userFriendlyMessage = error
      }

      // Show toast notification only
      toast.error(userFriendlyMessage)
      
      console.log('Error message:', userFriendlyMessage)
      // Don't set submitError to avoid showing error in the form box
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
      console.log('On final step, calling handleFinalSubmission...')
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
    console.log('updateFormData called for step:', currentStep)
    console.log('Step data received:', stepData)
    
    if (currentStep === 1) {
      setFormData({ ...formData, termBase: stepData })
    } else if (currentStep === 2) {
      setFormData({ ...formData, styleGuide: stepData })
    } else if (currentStep === 3) {
      setFormData({ ...formData, humanConfig: stepData })
    } else if (currentStep === 4) {
      setFormData({ ...formData, models: stepData })
    } else {
      console.log('Updating step 0 data:', stepData)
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
      return formData.humanConfig
    } else if (currentStep === 4) {
      return formData.models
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
                  className="flex items-center gap-1 text-gray-900 hover:text-[#00ab7d] cursor-pointer transition-colors"
                  onClick={() => router.push(`/projects/${project.id}`)}
                >
                  <span className="font-medium">{project.project_name}</span>
                </div>
                <ChevronRight className="w-3 h-3" />
                <div className="flex items-center gap-1 text-[#00ab7d]">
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
                <div className="text-sm text-red-700">
                  {submitError}
                </div>
              </div>
            )}

            {/* Step Content */}
            <div className="mb-8">
              <CurrentStepComponent 
                data={getStepData()} 
                onChange={updateFormData}
                jobId={formData.jobId}
                project={project}
                projectId={project.id}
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
                  className="bg-[#00ab7d] hover:bg-[#00ab7d] flex items-center gap-2 h-10 px-6 rounded-lg transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating...
                    </>
                  ) : currentStep === steps.length - 1 ? (
                    "Create Job"
                  ) : (
                    "Next"
                  )}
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
