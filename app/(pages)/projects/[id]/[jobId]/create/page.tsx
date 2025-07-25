"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, ChevronLeft, ChevronRight, FileText, Upload, Database, Palette, Bot } from "lucide-react"
import { JobDetailsStep } from "@/components/job-creation/job-details-step"
import { FileUploadStep } from "@/components/job-creation/file-upload-step"
import { TermBaseStep } from "@/components/job-creation/term-base-step"
import { StyleGuideStep } from "@/components/job-creation/style-guide-step"
import { ChooseModelsStep } from "@/components/job-creation/choose-models-step"
// import { AppSidebar } from "@/components/app-sidebar"
import { StepNavigation } from "@/components/job-creation/step-navigation"
import { createJob } from "@/services/jobService" // or correct path
// import { Alert, AlertDescription } from "@/components/ui/alert"
// import { X, AlertCircle, Loader2 } from "lucide-react"
// import { getErrorMessage } from "@/lib/errorUtils"

import { useRouter } from 'next/navigation'
import { useParams } from 'next/navigation'
import { useTitle } from '@/contexts/TitleContext'
import { getJobDetails } from '@/services/jobService' // Adjust the import path as necessary
import  { JobDetailsResponse , JobProject, Job } from "@/services/jobService"


interface JobCreationFlowProps {
  // project: JobProject | null
  job : Job | null
}


const stepNumberMap = {
  basic_step: 0,
  upload_src_file: 1,
  term_base_step: 2,
  style_guide_step: 3,
  prompt_step: 4,
  filter_step: 5,
  pipeline_step: 6,
}

function JobCreationFlow({ job }: JobCreationFlowProps) {
  // console.debug("JobCreationFlow job:", job)
  const [currentStep, setCurrentStep] = useState(
    job?.current_step ? stepNumberMap[job.current_step as keyof typeof stepNumberMap] : 0
  )
  // console.debug("JobCreationFlow currentStep:", currentStep)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

    const router = useRouter()

  const [formData, setFormData] = useState({
    // Step 1: Job Details
    jobName: job?.name || "",
    sourceLanguage: job?.source_language || "",
    targetLanguage: job?.target_language || "",

    // Step 2: File Upload
    file: null,
    sourceColumn: "",
    targetColumn: "",
    includeHiddenRows: false,
    excludeLocked: false,
    headers: [],

    // Step 3: Term Base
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

    // Step 4: Style Guide
    styleGuide: {
      files: [],
      styleGuidePrompt: "",
      selectedTemplate: "",
      isGenerating: false,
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
      subtitle: "Basic job information",
      icon: FileText,
      component: JobDetailsStep,
    },
    {
      title: "File Upload",
      subtitle: "Upload source files",
      icon: Upload,
      component: FileUploadStep,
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
      title: "Choose Models",
      subtitle: "Configure AI agents",
      icon: Bot,
      component: ChooseModelsStep,
    },
  ]

  const isStepValid = (step: number) => {
    switch (step) {
      case 0:
        return formData.jobName && formData.sourceLanguage && formData.targetLanguage
      case 1:
        const needsMapping =
          formData.file &&
          [".xlsx", ".csv", ".tsv"].some((ext) => formData.file?.name.toLowerCase().endsWith(ext.substring(1)))
        const isXliff =
          formData.file &&
          [".mqxliff", ".mxliff", ".sdlxliff"].some((ext) =>
            formData.file?.name.toLowerCase().endsWith(ext.substring(1)),
          )

        if (needsMapping) {
          return formData.file && formData.sourceColumn && formData.targetColumn
        } else if (isXliff) {
          return formData.file // XLIFF files only need the file, excludeLocked is optional
        } else {
          return formData.file
        }
      case 2:
        if (!formData.termBase.isActive) return true
        return formData.termBase.file && formData.termBase.sourceHeader && formData.termBase.targetHeader
      case 3:
        // return formData.styleGuide.styleGuidePrompt.trim().length > 0
        return true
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

  const handleNext = async () => {
  if (currentStep === 0) {
    submitStepOneForm()
  } else if (currentStep < steps.length - 1) {
    setCurrentStep(currentStep + 1)
  } else {
    onSubmit(formData) // Final submission
  }
}

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const updateFormData = (stepData: any) => {
    if (currentStep === 2) {
      setFormData({ ...formData, termBase: stepData })
    } else if (currentStep === 3) {
      setFormData({ ...formData, styleGuide: stepData })
    } else if (currentStep === 4) {
      setFormData({ ...formData, models: stepData })
    } else {
      setFormData({ ...formData, ...stepData })
    }
  }

  const getStepData = () => {
    switch (currentStep) {
      case 2:
        return formData.termBase
      case 3:
        return formData.styleGuide
      case 4:
        return formData.models
      default:
        return formData
    }
  }

  const CurrentStepComponent = steps[currentStep].component

  return (
    <div className="flex h-screen bg-gray-50">
      <StepNavigation currentStep={currentStep} steps={steps} />
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-4 overflow-auto">
          <div className="max-w-3xl">

        
            {submitError && (
  <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 shadow-sm">
    {submitError && (
      <ul className="mt-2 pl-4 list-disc text-xs text-red-700">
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
    )}
  </div>
)}

            {/* Step Content */}
            <div className="mb-6">
              <CurrentStepComponent data={getStepData()} onChange={updateFormData} jobId={job.id} projectId={job?.project?.id} />
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 0}
                className="flex items-center gap-2 bg-transparent h-8 rounded-md"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>

              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">
                  {currentStep + 1} of {steps.length} steps completed
                </span>
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid(currentStep)}
                  className="bg-[#35b083] hover:bg-[#2d9970] flex items-center gap-2 h-8 rounded-md"
                >
                  {currentStep === steps.length - 1 ? "Create Job" : "Next"}
                  {currentStep < steps.length - 1 && <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}



const Page = () => {
    const params = useParams();
    const { setTitle } = useTitle();
    const [job, setJob] = useState<JobDetailsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setTitle("Project Details");
    }, [setTitle]);

    useEffect(() => {
        async function fetchJob() {
            setLoading(true);
            setError(null);
            try {
                const jobData = await getJobDetails(parseInt(params.jobId as string));
                setJob(jobData || null);
            } catch (err) {
                setError("Failed to load job details");
            } finally {
                setLoading(false);
            }
        }
        if (params?.jobId) fetchJob();
    }, [params?.jobId]);

    return (
      job ? (
        <JobCreationFlow job={job?.data ?? null}  />
      ) : (
        <div>No job data available</div>
      )
    );
}
export default Page;