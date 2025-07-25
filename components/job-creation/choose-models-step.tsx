"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Bot, Settings } from "lucide-react"
import { useEffect, useState } from "react"
import { getAiProviders , createAiJob , JobAgentConfigPayload} from "@/services/jobService"

interface ChooseModelsStepProps {
  data: JobAgentConfigPayload
  onChange: (data: any) => void
  jobId: number
}

export function ChooseModelsStep({ data, onChange, jobId }: ChooseModelsStepProps) {
  const [providers, setProviders] = useState<any[]>([])
async function fetchProviders() {
      try {
        const res = await getAiProviders()
        // Map API response to expected format
        const mapProvider = (p: any) => ({
          id: String(p.id),
          name: p.name,
          models: Array.isArray(p.models)
            ? p.models.map((m: any) => ({ id: String(m.id), name: m.name }))
            : [],
        })
        if (Array.isArray(res)) {
          setProviders(res.map(mapProvider))
        } else if (Array.isArray(res?.data)) {
          setProviders(res.data.map(mapProvider))
        }
      } catch (err) {
        console.error("Failed to fetch AI providers:", err)
        
      }
    }
  useEffect(() => {
    
    fetchProviders()
  }, [])

  const getModelsForProvider = (providerId: string) => {
    const provider = providers.find((p) => p.id === providerId)
    return provider ? provider.models : []
  }

  const handleAgentChange = (agent: "agent1" | "agent2", field: string, value: any) => {
    const updatedAgent = { ...data[agent], [field]: value }
    // Reset model if provider changes
    if (field === "provider") {
      updatedAgent.model = ""
    }
    const newData = { ...data, [agent]: updatedAgent }
    onChange(newData)
  }

  const handleSubmitAgents = async () => {
    // Only submit if both agents have provider and model selected
    if (
      data.agent1.provider && data.agent1.model &&
      data.agent2.provider && data.agent2.model
    ) {
      try {
        await createAiJob(jobId, data)
        // Optionally show success or update UI
      } catch (err) {
        // Optionally handle error
      }
    }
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
                <SelectTrigger className="mt-1 h-8 rounded-md">
                  <SelectValue placeholder="Select AI provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={provider.id}>
                      {provider.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">Model *</Label>
              <Select
                value={data.agent1.model}
                onValueChange={(value) => handleAgentChange("agent1", "model", value)}
                disabled={!data.agent1.provider}
              >
                <SelectTrigger className="mt-1 h-8 rounded-md">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {getModelsForProvider(data.agent1.provider).map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Temperature</Label>
              <Input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={data.agent1.temperature}
                onChange={(e) => handleAgentChange("agent1", "temperature", Number.parseFloat(e.target.value) || 1)}
                className="mt-1 h-8 rounded-md"
              />
              <p className="text-xs text-gray-500 mt-1">Controls randomness (0-2, default: 1)</p>
            </div>

            <div>
              <Label className="text-sm font-medium">Batch Size</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={data.agent1.batchSize}
                onChange={(e) => handleAgentChange("agent1", "batchSize", Number.parseInt(e.target.value) || 50)}
                className="mt-1 h-8 rounded-md"
              />
              <p className="text-xs text-gray-500 mt-1">Number of segments per batch</p>
            </div>
          </div>

          {/* Configuration Preview */}
          {data.agent1.provider && data.agent1.model && (
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <div className="text-xs text-blue-800">
                <div className="font-medium mb-1">Configuration Preview:</div>
                <div>
                  <strong>Provider:</strong> {getProviderName(data.agent1.provider)}
                </div>
                <div>
                  <strong>Model:</strong> {getModelName(data.agent1.provider, data.agent1.model)}
                </div>
                <div>
                  <strong>Temperature:</strong> {data.agent1.temperature}
                </div>
                <div>
                  <strong>Batch Size:</strong> {data.agent1.batchSize}
                </div>
              </div>
            </div>
          )}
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
                <SelectTrigger className="mt-1 h-8 rounded-md">
                  <SelectValue placeholder="Select AI provider" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={provider.id}>
                      {provider.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium">Model *</Label>
              <Select
                value={data.agent2.model}
                onValueChange={(value) => handleAgentChange("agent2", "model", value)}
                disabled={!data.agent2.provider}
              >
                <SelectTrigger className="mt-1 h-8 rounded-md">
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {getModelsForProvider(data.agent2.provider).map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Temperature</Label>
              <Input
                type="number"
                min="0"
                max="2"
                step="0.1"
                value={data.agent2.temperature}
                onChange={(e) => handleAgentChange("agent2", "temperature", Number.parseFloat(e.target.value) || 1)}
                className="mt-1 h-8 rounded-md"
              />
              <p className="text-xs text-gray-500 mt-1">Controls randomness (0-2, default: 1)</p>
            </div>

            <div>
              <Label className="text-sm font-medium">Batch Size</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={data.agent2.batchSize}
                onChange={(e) => handleAgentChange("agent2", "batchSize", Number.parseInt(e.target.value) || 50)}
                className="mt-1 h-8 rounded-md"
              />
              <p className="text-xs text-gray-500 mt-1">Number of segments per batch</p>
            </div>
          </div>

          {/* Configuration Preview */}
          {data.agent2.provider && data.agent2.model && (
            <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
              <div className="text-xs text-purple-800">
                <div className="font-medium mb-1">Configuration Preview:</div>
                <div>
                  <strong>Provider:</strong> {getProviderName(data.agent2.provider)}
                </div>
                <div>
                  <strong>Model:</strong> {getModelName(data.agent2.provider, data.agent2.model)}
                </div>
                <div>
                  <strong>Temperature:</strong> {data.agent2.temperature}
                </div>
                <div>
                  <strong>Batch Size:</strong> {data.agent2.batchSize}
                </div>
              </div>
            </div>
          )}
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

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSubmitAgents}
          className="px-4 py-2 rounded-md bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
        >
          Submit Configurations
        </button>
      </div>
    </div>
  )
}
