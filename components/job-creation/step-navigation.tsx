"use client"

import type React from "react"

interface StepNavigationProps {
  currentStep: number
  steps: Array<{
    title: string
    subtitle: string
    icon: React.ComponentType<any>
  }>
}

export function StepNavigation({ currentStep, steps }: StepNavigationProps) {
  return (
    <div className="w-60 bg-white border-r border-gray-200 p-3">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Job Creation Steps</h2>
        <p className="text-xs text-gray-500">Complete each step to create your job</p>
      </div>

      <div className="space-y-1">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = index === currentStep
          const isCompleted = index < currentStep
          const isUpcoming = index > currentStep

          return (
            <div
              key={index}
              className={`flex items-center gap-2 p-2 rounded-lg transition-all ${
                isActive
                  ? "bg-[#35b083]/10 border-l-4 border-[#35b083]"
                  : isCompleted
                    ? "bg-green-50 hover:bg-green-100"
                    : "hover:bg-gray-50"
              }`}
            >
              <div
                className={`flex items-center justify-center w-6 h-6 rounded-lg ${
                  isActive
                    ? "bg-[#35b083] text-white"
                    : isCompleted
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 text-gray-400"
                }`}
              >
                {isCompleted ? (
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <Icon className="w-3 h-3" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div
                  className={`text-xs font-medium ${
                    isActive ? "text-[#35b083]" : isCompleted ? "text-green-700" : "text-gray-900"
                  }`}
                >
                  {step.title}
                </div>
                <div
                  className={`text-xs ${
                    isActive ? "text-[#35b083]/70" : isCompleted ? "text-green-600" : "text-gray-500"
                  }`}
                >
                  {step.subtitle}
                </div>
              </div>

              <div
                className={`text-xs font-medium px-1 py-0.5 rounded-md ${
                  isActive
                    ? "bg-[#35b083] text-white"
                    : isCompleted
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-600"
                }`}
              >
                {index + 1}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
