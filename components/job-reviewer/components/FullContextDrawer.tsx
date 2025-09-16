import { Button } from '@/components/ui/button'
import { PanelLeftClose, Search } from 'lucide-react'
import { DrawerProps, ContextData } from '../types'

interface FullContextDrawerProps extends DrawerProps {
  filteredData: ContextData[]
  sourceFilter: string
  targetFilter: string
  onSourceFilterChange: (value: string) => void
  onTargetFilterChange: (value: string) => void
  onSegmentSelect: (segmentId: string) => void
  currentSegmentId: string
}

export function FullContextDrawer({
  isOpen,
  onClose,
  filteredData,
  sourceFilter,
  targetFilter,
  onSourceFilterChange,
  onTargetFilterChange,
  onSegmentSelect,
  currentSegmentId
}: FullContextDrawerProps) {
  return (
    <div className={`fixed left-0 top-0 h-full bg-white shadow-2xl transition-transform duration-300 ease-in-out z-50 border-r-2 border-green-600 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    }`} style={{ width: '550px', top: '52px', height: 'calc(100vh - 52px)' }}>
      <div className="flex flex-col h-full">
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">Full Context</h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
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
                        onChange={(e) => onSourceFilterChange(e.target.value)}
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
                        onChange={(e) => onTargetFilterChange(e.target.value)}
                        className="w-full pl-7 pr-2 py-1 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-transparent placeholder:text-gray-400 placeholder:font-light"
                      />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-300">
                {filteredData.map((row, index) => {
                  const isActive = row.id === currentSegmentId
                  const uniqueKey = row.id || `row-${index}`
                  return (
                    <tr
                      key={uniqueKey}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isActive 
                          ? 'bg-blue-50 border-l-4 border-l-blue-500' 
                          : index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                      } hover:bg-gray-100`}
                      onClick={() => onSegmentSelect(row.id)}
                    >
                      <td className="px-3 py-3 text-sm font-mono text-gray-900">
                        {row.id}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        <div className="break-words leading-relaxed">
                          {row.source}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        <div className="break-words leading-relaxed">
                          {row.target}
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
  )
} 