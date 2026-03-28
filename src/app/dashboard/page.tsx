'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/')
        return
      }
      setUser(user)

      const { data } = await supabase
        .from('quiz_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10)

      setSessions(data || [])
      setLoading(false)
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const avgScore = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + (s.score / s.total_questions) * 100, 0) / sessions.length)
    : 0

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500 text-lg">Loading...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🧠</span>
          <span className="font-bold text-gray-800 text-lg">AI Study Assistant</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-500 text-sm">{user?.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Welcome back! 👋
        </h1>

        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-indigo-600">{sessions.length}</p>
            <p className="text-gray-500 text-sm mt-1">Quizzes taken</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-green-600">{avgScore}%</p>
            <p className="text-gray-500 text-sm mt-1">Average score</p>
          </div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 text-center">
            <p className="text-3xl font-bold text-orange-500">
              {sessions.filter(s => (s.score / s.total_questions) * 100 === 100).length}
            </p>
            <p className="text-gray-500 text-sm mt-1">Perfect scores</p>
          </div>
        </div>

        {/* Start quiz button */}
        <div className="bg-indigo-600 rounded-xl p-6 mb-8 text-white flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Ready to study?</h2>
            <p className="text-indigo-200 text-sm mt-1">Generate an AI quiz on any topic</p>
          </div>
          <button
            onClick={() => router.push('/quiz')}
            className="bg-white text-indigo-600 font-semibold px-6 py-3 rounded-lg hover:bg-indigo-50 transition"
          >
            Start Quiz →
          </button>
        </div>

        {/* Recent sessions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800">Recent quizzes</h2>
          </div>
          {sessions.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <p className="text-4xl mb-2">📚</p>
              <p>No quizzes yet — take your first one!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {sessions.map((s) => (
                <div key={s.id} className="p-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-700">{s.topic}</p>
                    <p className="text-sm text-gray-400">
                      {new Date(s.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-indigo-600">
                      {s.score}/{s.total_questions}
                    </p>
                    <p className="text-sm text-gray-400">
                      {Math.round((s.score / s.total_questions) * 100)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}