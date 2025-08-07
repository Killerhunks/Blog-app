import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/PostCard'
import api from '../services/api'
import { Edit, Camera, Mail, Calendar } from 'lucide-react'

const Profile = () => {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ postsCount: 0, likesCount: 0 })

  useEffect(() => {
    if (user) {
      fetchUserPosts()
    }
  }, [user])

  const fetchUserPosts = async () => {
    try {
      const response = await api.get(`/posts/user/${user._id}`)
      const userPosts = response.data.data
      setPosts(userPosts)
      
      const likesCount = userPosts.reduce((total, post) => total + post.likeCount, 0)
      setStats({
        postsCount: userPosts.length,
        likesCount
      })
    } catch (error) {
      console.error('Error fetching user posts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePost = (postId) => {
    setPosts(posts.filter(post => post._id !== postId))
    setStats(prev => ({ ...prev, postsCount: prev.postsCount - 1 }))
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-600">Loading profile...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mb-8">
        {/* Cover Image */}
        <div className="h-48 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 relative">
          {user.coverImage && (
            <img src={user.coverImage} alt="Cover" className="w-full h-full object-cover" />
          )}
          <button className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-all">
            <Camera size={20} />
          </button>
        </div>
        
        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16 relative">
            <div className="flex flex-col sm:flex-row sm:items-end">
              {/* Avatar */}
              <div className="relative mb-4 sm:mb-0 sm:mr-6">
                <img 
                  src={user.avatar || '/default-avatar.png'} 
                  alt={user.fullName}
                  className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
                />
                <button className="absolute bottom-2 right-2 p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors">
                  <Camera size={16} />
                </button>
              </div>
              
              {/* User Details */}
              <div className="sm:pb-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-1">{user.fullName}</h1>
                <p className="text-xl text-gray-600 mb-3">@{user.userName}</p>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-600">
                    <Mail size={16} className="mr-2" />
                    {user.email}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Calendar size={16} className="mr-2" />
                    Joined {formatDate(user.createdAt)}
                  </div>
                </div>
              </div>
            </div>
            
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 self-start sm:self-auto mt-4 sm:mt-0">
              <Edit size={20} />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center">
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.postsCount}</div>
          <div className="text-gray-600">Posts</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 text-center">
          <div className="text-3xl font-bold text-gray-900 mb-1">{stats.likesCount}</div>
          <div className="text-gray-600">Likes Received</div>
        </div>
      </div>

      {/* User Posts */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">My Posts</h2>
        {posts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
            <p className="text-gray-600 text-lg">You haven't created any posts yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map(post => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={handleDeletePost}
                onUpdate={() => {}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile
