"use client"

import type React from "react"
import { Check } from "lucide-react"

interface StepNavigationProps {
  currentStep: number
  steps: Array<{
    title: string
    subtitle: string
    icon: React.ComponentType<any>
  }>
  onStepClick?: (stepIndex: number) => void
}

export function StepNavigation({ currentStep, steps, onStepClick }: StepNavigationProps) {
  console.log('StepNavigation props:', { currentStep, stepsLength: steps.length });
  
  // Safeguard: Ensure currentStep is within bounds
  const safeCurrentStep = Math.max(0, Math.min(currentStep, steps.length - 1));
  
  // Safeguard: Ensure steps array is valid
  if (!steps || steps.length === 0) {
    return (
      <div className="w-72 bg-white border-r border-gray-200 p-6 shadow-sm h-screen overflow-y-auto">
        <div className="text-center text-gray-500">Loading steps...</div>
      </div>
    );
  }

  const handleStepClick = (stepIndex: number) => {
    // Allow navigation to completed steps or current step
    if (stepIndex <= safeCurrentStep && onStepClick) {
      onStepClick(stepIndex);
    }
  };
  
  return (
    <div className="w-72 bg-white border-r border-gray-200 p-6 shadow-sm h-screen overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Job Creation</h2>
        <p className="text-xs text-gray-600 leading-relaxed">Complete each step to create your translation job</p>
      </div>

      <div className="space-y-2">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = index === safeCurrentStep
          const isCompleted = index < safeCurrentStep
          const isUpcoming = index > safeCurrentStep

          return (
            <div
              key={index}
              className={`group relative flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ease-in-out ${
                index <= safeCurrentStep ? 'cursor-pointer' : 'cursor-not-allowed'
              } ${
                isActive
                  ? "bg-gradient-to-r from-[#35b083]/10 to-[#35b083]/5 border border-[#35b083]/20 shadow-sm"
                  : isCompleted
                    ? "bg-gradient-to-r from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 border border-green-200/50 hover:border-green-300/70"
                    : "bg-gray-50 hover:bg-gray-100 border border-transparent hover:border-gray-200"
              }`}
              onClick={() => handleStepClick(index)}
            >
              {/* Step Number and Icon */}
              <div className="flex-shrink-0">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full transition-all duration-300 ease-in-out ${
                    isActive
                      ? "bg-[#35b083] text-white shadow-lg shadow-[#35b083]/25 scale-105"
                      : isCompleted
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-md"
                        : "bg-gray-200 text-gray-500 group-hover:bg-gray-300 group-hover:text-gray-600"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
              </div>

              {/* Step Content */}
              <div className="flex-1 min-w-0">
                <div
                  className={`text-sm font-semibold mb-0.5 transition-colors duration-200 ${
                    isActive 
                      ? "text-[#35b083]" 
                      : isCompleted 
                        ? "text-green-800" 
                        : "text-gray-700 group-hover:text-gray-900"
                  }`}
                >
                  {step.title}
                </div>
                <div
                  className={`text-xs leading-relaxed transition-colors duration-200 ${
                    isActive 
                      ? "text-[#35b083]/80" 
                      : isCompleted 
                        ? "text-green-600" 
                        : "text-gray-500 group-hover:text-gray-600"
                  }`}
                >
                  {step.subtitle}
                </div>
              </div>

              {/* Step Number Badge */}
              <div className="flex-shrink-0">
                <div
                  className={`flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-[#35b083] text-white shadow-sm"
                      : isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-gray-300 text-gray-600 group-hover:bg-gray-400 group-hover:text-gray-700"
                  }`}
                >
                  {index + 1}
                </div>
              </div>

              {/* Active Indicator */}
              {isActive && (
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-[#35b083] rounded-r-full" />
              )}
            </div>
          )
        })}
      </div>

      {/* Progress Indicator */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-gray-600">Progress</span>
          <span className="text-xs font-bold text-[#35b083]">
            {Math.round(((safeCurrentStep + 1) / steps.length) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-1.5">
          <div 
            className="bg-gradient-to-r from-[#35b083] to-[#2d9970] h-1.5 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((safeCurrentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
