import React, { useState, useEffect } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const CommentSection = ({ postId, onCommentCountChange }) => {
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchingComments, setFetchingComments] = useState(true)

  useEffect(() => {
    fetchComments()
  }, [postId])

  useEffect(() => {
    onCommentCountChange(comments.length)
  }, [comments, onCommentCountChange])

  const fetchComments = async () => {
    try {
      setFetchingComments(true)
      const response = await api.get(`/comments/${postId}`)
      setComments(response.data.data)
    } catch (error) {
      console.error('Error fetching comments:', error)
    } finally {
      setFetchingComments(false)
    }
  }

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return

    setLoading(true)
    try {
      const response = await api.post(`/comments/${postId}`, {
        content: newComment.trim()
      })
      setComments([response.data.data, ...comments])
      setNewComment('')
    } catch (error) {
      console.error('Error adding comment:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await api.delete(`/comments/delete/${commentId}`)
        setComments(comments.filter(comment => comment._id !== commentId))
      } catch (error) {
        console.error('Error deleting comment:', error)
      }
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-4">
      {/* Add Comment Form */}
      <form onSubmit={handleAddComment} className="flex space-x-3">
        <img 
          src={user.avatar || '/default-avatar.png'} 
          alt={user.fullName}
          className="w-8 h-8 rounded-full object-cover flex-shrink-0"
        />
        <div className="flex-1">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-500 transition-colors text-sm"
              maxLength="200"
            />
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Send size={14} />
              )}
            </button>
          </div>
          {newComment && (
            <div className="text-right mt-1">
              <span className={`text-xs ${newComment.length > 180 ? 'text-red-500' : 'text-gray-400'}`}>
                {newComment.length}/200
              </span>
            </div>
          )}
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {fetchingComments ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 text-sm mt-2">Loading comments...</p>
          </div>
        ) : comments.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map(comment => (
            <div key={comment._id} className="flex space-x-3 p-3 bg-gray-50 rounded-lg">
              <img 
                src={comment.owner.avatar || '/default-avatar.png'} 
                alt={comment.owner.fullName}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <h5 className="font-medium text-gray-900 text-sm">{comment.owner.fullName}</h5>
                    <span className="text-gray-500 text-sm">@{comment.owner.userName}</span>
                    <span className="text-gray-400 text-xs">•</span>
                    <span className="text-gray-400 text-xs">{formatDate(comment.createdAt)}</span>
                  </div>
                  
                  {user._id === comment.owner._id && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      title="Delete comment"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
                <p className="text-gray-700 text-sm mt-1 break-words">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CommentSection
