import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MessageSquare, Send, User, UserCheck } from 'lucide-react'

interface Comment {
  id: string
  author: string
  role: 'reviewer1' | 'translator' | 'reviewer2'
  content: string
  timestamp: string
  isReply?: boolean
}

interface CommentSectionProps {
  segmentId: string
  currentSegment: any
  userRole?: 'reviewer1' | 'translator' | 'reviewer2'
}

// Mock comments data
const MOCK_COMMENTS: Comment[] = [
  {
    id: '1',
    author: 'Reviewer 1',
    role: 'reviewer1',
    content: 'The translation looks good overall, but I noticed a minor terminology inconsistency in line 3.',
    timestamp: '2024-01-15 10:30 AM'
  },
  {
    id: '2',
    author: 'Translator',
    role: 'translator',
    content: 'Thank you for the feedback. I have updated the terminology to be more consistent.',
    timestamp: '2024-01-15 11:45 AM',
    isReply: true
  },
  {
    id: '3',
    author: 'Reviewer 1',
    role: 'reviewer1',
    content: 'Perfect! The changes look much better now.',
    timestamp: '2024-01-15 02:15 PM'
  },
  {
    id: '4',
    author: 'Translator',
    role: 'translator',
    content: 'I have reviewed the segment and made the necessary corrections. The terminology is now consistent throughout.',
    timestamp: '2024-01-15 03:20 PM'
  },
  {
    id: '5',
    author: 'Translator',
    role: 'translator',
    content: 'Please note that I have also improved the flow of the translation to make it more natural in the target language.',
    timestamp: '2024-01-15 04:15 PM'
  }
]

export function CommentSection({ segmentId, currentSegment, userRole = 'reviewer2' }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS)
  const [newComment, setNewComment] = useState('')
  const [isReplying, setIsReplying] = useState(false)

  // Filter comments based on user role
  const filteredComments = comments.filter(comment => {
    if (userRole === 'reviewer2') {
      // Reviewer 2 only sees translator comments
      return comment.role === 'translator'
    }
    // Other roles see all comments
    return true
  })

  const handleAddComment = () => {
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now().toString(),
        author: 'Reviewer 2',
        role: 'reviewer2',
        content: newComment,
        timestamp: new Date().toLocaleString('en-US', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }),
        isReply: true
      }
      
      setComments([...comments, comment])
      setNewComment('')
      setIsReplying(false)
    }
  }

  const handleReply = () => {
    setIsReplying(true)
  }

  const handleCancelReply = () => {
    setIsReplying(false)
    setNewComment('')
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'reviewer1':
        return <User className="h-4 w-4 text-blue-600" />
      case 'translator':
        return <UserCheck className="h-4 w-4 text-green-600" />
      case 'reviewer2':
        return <User className="h-4 w-4 text-purple-600" />
      default:
        return <User className="h-4 w-4 text-gray-600" />
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'reviewer1':
        return <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">Reviewer 1</Badge>
      case 'translator':
        return <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">Translator</Badge>
      case 'reviewer2':
        return <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">Reviewer 2</Badge>
      default:
        return <Badge variant="outline" className="text-xs">Unknown</Badge>
    }
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-gray-600" />
            Comments
          </CardTitle>
          {!isReplying && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReply}
              className="flex items-center gap-2"
            >
              <MessageSquare className="h-3 w-3" />
              Reply
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comments List */}
        <div className="space-y-3 max-h-48 overflow-y-auto">
          {filteredComments.map((comment) => (
            <div
              key={comment.id}
              className={`p-3 rounded-lg border ${
                comment.isReply 
                  ? 'bg-gray-50 border-gray-200 ml-4' 
                  : 'bg-white border-gray-300'
              }`}
            >
              <div className="flex items-start gap-2 mb-2">
                {getRoleIcon(comment.role)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {comment.author}
                    </span>
                    {getRoleBadge(comment.role)}
                  </div>
                  <p className="text-xs text-gray-500">{comment.timestamp}</p>
                </div>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                {comment.content}
              </p>
            </div>
          ))}
        </div>

        {/* Reply Section */}
        {isReplying && (
          <div className="border-t pt-3">
            <div className="space-y-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add your comment..."
                className="w-full bg-white border border-gray-300 rounded-lg p-3 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows={3}
              />
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleAddComment}
                  disabled={!newComment.trim()}
                  className="flex items-center gap-2"
                  size="sm"
                >
                  <Send className="h-3 w-3" />
                  Send
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancelReply}
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
} 