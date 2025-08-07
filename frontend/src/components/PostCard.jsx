import React, { useState } from 'react'
import { Heart, Trash2, Edit, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import CommentSection from './CommentSection'

const PostCard = ({ post, onDelete, onUpdate }) => {
  const { user } = useAuth()
  const [isLiked, setIsLiked] = useState(post.isLiked)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [loading, setLoading] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [commentCount, setCommentCount] = useState(0)

  const handleLike = async () => {
    if (loading) return
    
    setLoading(true)
    try {
      const response = await api.patch(`/posts/${post._id}/like`)
      setIsLiked(response.data.data.isLiked)
      setLikeCount(response.data.data.likeCount)
    } catch (error) {
      console.error('Error toggling like:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await api.delete(`/posts/${post._id}`)
        onDelete(post._id)
      } catch (error) {
        console.error('Error deleting post:', error)
      }
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isOwner = user?._id === post.owner._id

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <img 
            src={post.owner.avatar || '/default-avatar.png'} 
            alt={post.owner.fullName}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <h4 className="font-semibold text-gray-900">{post.owner.fullName}</h4>
            <p className="text-sm text-gray-500">@{post.owner.userName}</p>
          </div>
        </div>
        
        {isOwner && (
          <div className="flex space-x-2">
            <button 
              onClick={() => onUpdate(post._id)}
              className="p-2 rounded-full hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
              title="Edit post"
            >
              <Edit size={16} />
            </button>
            <button 
              onClick={handleDelete}
              className="p-2 rounded-full hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
              title="Delete post"
            >
              <Trash2 size={16} />
            </button>
          </div>
        )}
      </div>
      
      <div className="mb-4">
        <p className="text-gray-800 leading-relaxed">{post.content}</p>
      </div>
      
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleLike}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
              isLiked 
                ? 'text-red-500 bg-red-50 hover:bg-red-100' 
                : 'text-gray-500 hover:text-red-500 hover:bg-red-50'
            }`}
            disabled={loading}
          >
            <Heart 
              size={16} 
              fill={isLiked ? '#ef4444' : 'none'} 
              className={loading ? 'animate-pulse' : ''}
            />
            <span className="text-sm font-medium">{likeCount}</span>
          </button>

          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 hover:text-blue-500 hover:bg-blue-50 transition-all"
          >
            <MessageCircle size={16} />
            <span className="text-sm font-medium">{commentCount}</span>
          </button>
        </div>
        
        <span className="text-sm text-gray-500">{formatDate(post.createdAt)}</span>
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <CommentSection 
            postId={post._id} 
            onCommentCountChange={setCommentCount}
          />
        </div>
      )}
    </div>
  )
}

export default PostCard
