"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Bot, Settings } from "lucide-react"
import { useEffect, useState } from "react"
import { getAiProviders, getAiModels, createAiJob, JobAgentConfigPayload } from "@/services/jobService"

interface ChooseModelsStepProps {
  data: JobAgentConfigPayload
  onChange: (data: any) => void
  jobId: number
}

export function ChooseModelsStep({ data, onChange, jobId }: ChooseModelsStepProps) {
  const [providers, setProviders] = useState<any[]>([])
  const [models, setModels] = useState<{ [providerId: string]: any[] }>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadingModels, setLoadingModels] = useState<{ [providerId: string]: boolean }>({})

  async function fetchProviders() {
    try {
      setLoading(true)
      setError(null)
      console.log('Fetching AI providers...')
      
      const res = await getAiProviders()
      console.log('AI providers response:', res)
      console.log('Response type:', typeof res)
      console.log('Response keys:', res ? Object.keys(res as any) : 'null')
      
      // Handle the response structure - API returns { status, message, data: { results: [...] } }
      let providersData = []
      
      if (res && (res as any).data && (res as any).data.results) {
        // API response structure: { status, message, data: { results: [...] } }
        console.log('Found res.data.results:', (res as any).data.results)
        providersData = (res as any).data.results
      } else if (res && (res as any).data && Array.isArray((res as any).data)) {
        // Fallback: if data is directly an array
        console.log('Found res.data as array:', (res as any).data)
        providersData = (res as any).data
      } else if (Array.isArray(res)) {
        // If response is directly an array
        console.log('Response is directly an array:', res)
        providersData = res
      } else {
        console.error('Unexpected response structure:', res)
        setError('Failed to load providers: Unexpected response structure')
        return
      }
      
      console.log('Providers data before mapping:', providersData)
      
      // Map API response to expected format
      const mapProvider = (p: any) => {
        console.log('Mapping provider:', p)
        return {
          id: String(p.id),
          name: p.name_display || p.name, // Use name_display if available, fallback to name
          originalName: p.name, // Keep original name for API calls
          models: Array.isArray(p.models)
            ? p.models.map((m: any) => ({ id: String(m.id), name: m.name }))
            : [],
        }
      }
      
      const mappedProviders = providersData.map(mapProvider)
      console.log('Mapped providers:', mappedProviders)
      console.log('Provider count:', mappedProviders.length)
      
      setProviders(mappedProviders)
    } catch (err) {
      console.error("Failed to fetch AI providers:", err)
      setError(`Failed to load AI providers: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProviders()
  }, [])

  const fetchModelsForProvider = async (providerId: string, providerName: string) => {
    try {
      setLoadingModels(prev => ({ ...prev, [providerId]: true }))
      
      // Find the provider to get the original name for API call
      const provider = providers.find(p => p.id === providerId)
      const originalProviderName = provider?.originalName || providerName
      
      console.log('Fetching models for provider:', originalProviderName)
      const response = await getAiModels({ provider_name: originalProviderName })
      console.log('Models API response:', response)
      
      if (response.status === 'success' && response.data?.models?.results) {
        const mappedModels = response.data.models.results.map((model: any) => ({
          id: String(model.id),
          name: model.name,
          status: model.status
        }))
        
        setModels(prev => ({ ...prev, [providerId]: mappedModels }))
        console.log('Models loaded for provider', providerName, ':', mappedModels)
      } else {
        console.error('Failed to load models for provider:', providerName, response)
        setModels(prev => ({ ...prev, [providerId]: [] }))
      }
    } catch (err) {
      console.error('Error fetching models for provider:', providerName, err)
      setModels(prev => ({ ...prev, [providerId]: [] }))
    } finally {
      setLoadingModels(prev => ({ ...prev, [providerId]: false }))
    }
  }

  const getModelsForProvider = (providerId: string) => {
    return models[providerId] || []
  }

  const handleAgentChange = (agent: "agent1" | "agent2", field: string, value: any) => {
    const updatedAgent = { ...data[agent], [field]: value }
    
    // Reset model if provider changes and fetch new models
    if (field === "provider") {
      updatedAgent.model = ""
      
      // Fetch models for the selected provider
      const selectedProvider = providers.find(p => p.id === value)
      if (selectedProvider) {
        fetchModelsForProvider(value, selectedProvider.originalName || selectedProvider.name)
      }
    }
    
    const newData = { ...data, [agent]: updatedAgent }
    onChange(newData)
  }

  const handleSubmitAgents = async () => {
    // Store data locally without API call - will be submitted in final submission
    // No API call needed here - data is already being stored via onChange
  }

  const getProviderName = (providerId: string) => {
    const provider = providers.find((p) => p.id === providerId)
    return provider ? provider.name : ""
  }

  const getModelName = (providerId: string, modelId: string) => {
    const provider = providers.find((p: any) => p.id === providerId)
    if (!provider) return ""
    const model = provider.models.find((m: { id: string }) => m.id === modelId)
    return model ? model.name : ""
  }

  return (
    <div className="space-y-4">
      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Bot className="w-6 h-6 text-[#35b083]" />
            <h3 className="text-lg font-semibold text-gray-900">AI Configuration</h3>
          </div>
          <div className="space-y-4">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Bot className="w-6 h-6 text-[#35b083]" />
            <h3 className="text-lg font-semibold text-gray-900">AI Configuration</h3>
          </div>
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">{error}</p>
            <button 
              onClick={fetchProviders}
              className="mt-2 px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!loading && !error && (
        <>
          {/* Agent 1 Configuration */}
          <Card className="rounded-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="w-4 h-4 text-blue-500" />
                Agent 1 - Initial LQA Pass
              </CardTitle>
              <p className="text-xs text-gray-500">Configure the first agent for initial language quality assessment</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Provider *</Label>
                  <Select value={data.agent1.provider} onValueChange={(value) => handleAgentChange("agent1", "provider", value)}>
                    <SelectTrigger className="mt-1 h-10 rounded-md">
                      <SelectValue placeholder="Select AI provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {providers.length > 0 ? (
                        providers.map((provider) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          No providers available
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium">Model *</Label>
                  <Select
                    value={data.agent1.model}
                    onValueChange={(value) => handleAgentChange("agent1", "model", value)}
                    disabled={!data.agent1.provider || loadingModels[data.agent1.provider]}
                  >
                    <SelectTrigger className="mt-1 h-10 rounded-md">
                      <SelectValue placeholder={
                        loadingModels[data.agent1.provider] 
                          ? "Loading models..." 
                          : "Select model"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingModels[data.agent1.provider] ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          Loading models...
                        </div>
                      ) : getModelsForProvider(data.agent1.provider).length > 0 ? (
                        getModelsForProvider(data.agent1.provider).map((model: any) => (
                          <SelectItem key={model.id} value={model.id}>
                            {model.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          No models available for this provider
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>


            </CardContent>
          </Card>

          {/* Agent 2 Configuration */}
          <Card className="rounded-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Bot className="w-4 h-4 text-purple-500" />
                Agent 2 - Reviewer
              </CardTitle>
              <p className="text-xs text-gray-500">Configure the second agent for review and validation</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Provider *</Label>
                  <Select value={data.agent2.provider} onValueChange={(value) => handleAgentChange("agent2", "provider", value)}>
                    <SelectTrigger className="mt-1 h-10 rounded-md">
                      <SelectValue placeholder="Select AI provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {providers.length > 0 ? (
                        providers.map((provider) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          No providers available
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm font-medium">Model *</Label>
                  <Select
                    value={data.agent2.model}
                    onValueChange={(value) => handleAgentChange("agent2", "model", value)}
                    disabled={!data.agent2.provider || loadingModels[data.agent2.provider]}
                  >
                    <SelectTrigger className="mt-1 h-10 rounded-md">
                      <SelectValue placeholder={
                        loadingModels[data.agent2.provider] 
                          ? "Loading models..." 
                          : "Select model"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {loadingModels[data.agent2.provider] ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          Loading models...
                        </div>
                      ) : getModelsForProvider(data.agent2.provider).length > 0 ? (
                        getModelsForProvider(data.agent2.provider).map((model: any) => (
                          <SelectItem key={model.id} value={model.id}>
                            {model.name}
                          </SelectItem>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-sm text-gray-500">
                          No models available for this provider
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>


            </CardContent>
          </Card>

          {/* Overall Configuration Summary */}
          {data.agent1.provider && data.agent1.model && data.agent2.provider && data.agent2.model && (
            <Card className="rounded-lg bg-green-50 border-green-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2 text-green-800">
                  <Settings className="w-4 h-4" />
                  Configuration Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-medium text-green-800 mb-2">Agent 1 (Initial LQA)</div>
                    <div className="space-y-1 text-green-700">
                      <div>
                        {getProviderName(data.agent1.provider)} - {getModelName(data.agent1.provider, data.agent1.model)}
                      </div>
                      <div>
                        Temperature: {data.agent1.temperature} | Batch: {data.agent1.batchSize}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-green-800 mb-2">Agent 2 (Reviewer)</div>
                    <div className="space-y-1 text-green-700">
                      <div>
                        {getProviderName(data.agent2.provider)} - {getModelName(data.agent2.provider, data.agent2.model)}
                      </div>
                      <div>
                        Temperature: {data.agent2.temperature} | Batch: {data.agent2.batchSize}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}


    </div>
  )
}
