'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

interface Question {
  question: string
  options: string[]
  correct: string
  explanation: string
}

export default function QuizPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [topic, setTopic] = useState('')
  const [difficulty, setDifficulty] = useState('beginner')
  const [questions, setQuestions] = useState<Question[]>([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push('/')
      else setUser(user)
    })
  }, [])

  const generateQuiz = async () => {
    if (!topic.trim()) return alert('Please enter a topic!')
    setLoading(true)
    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, difficulty })
      })
      const data = await res.json()
      console.log('Quiz data received:', data)

      if (data.error) {
        alert('Error: ' + data.error)
        setLoading(false)
        return
      }

      if (!data.questions || !Array.isArray(data.questions) || data.questions.length === 0) {
        alert('AI returned invalid data. Please try again!')
        setLoading(false)
        return
      }

      setQuestions(data.questions)
      setQuizStarted(true)
      setCurrent(0)
      setScore(0)
      setSelected(null)
      setShowResult(false)
    } catch (e) {
      console.error('Error:', e)
      alert('Failed to generate quiz. Try again!')
    }
    setLoading(false)
  }

  const handleAnswer = (option: string) => {
    if (selected) return
    setSelected(option)
    if (option === questions[current].correct) {
      setScore(s => s + 1)
    }
  }

  const handleNext = async () => {
    if (current + 1 < questions.length) {
      setCurrent(c => c + 1)
      setSelected(null)
    } else {
      if (user) {
        await supabase.from('quiz_sessions').insert({
          user_id: user.id,
          topic,
          score,
          total_questions: questions.length
        })
      }
      setShowResult(true)
    }
  }

  // Setup screen
  if (!quizStarted && !showResult) return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-gray-600 mb-4 text-sm">
          ← Back to dashboard
        </button>
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">🎯</div>
          <h1 className="text-2xl font-bold text-gray-800">Generate AI Quiz</h1>
          <p className="text-gray-500 text-sm mt-1">Enter any topic and get instant questions</p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <input
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && generateQuiz()}
              placeholder="e.g. Machine Learning, Python, World War 2..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <button
            onClick={generateQuiz}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50"
          >
            {loading ? '🤖 AI is generating questions...' : 'Generate Quiz ✨'}
          </button>
        </div>
      </div>
    </div>
  )

  // Results screen
  if (showResult) return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md text-center">
        <div className="text-6xl mb-4">
          {score === questions.length ? '🏆' : score >= questions.length / 2 ? '🎉' : '📚'}
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Quiz Complete!</h1>
        <p className="text-gray-500 mb-6">Topic: <strong>{topic}</strong></p>
        <div className="bg-indigo-50 rounded-xl p-6 mb-6">
          <p className="text-5xl font-bold text-indigo-600">{score}/{questions.length}</p>
          <p className="text-gray-500 mt-1">{Math.round((score / questions.length) * 100)}% correct</p>
        </div>
        <div className="space-y-3">
          <button
            onClick={() => { setQuizStarted(false); setShowResult(false); setTopic('') }}
            className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 transition"
          >
            Try another topic
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    </div>
  )

  // Quiz screen
  if (questions.length === 0) return null
  const q = questions[current]
  if (!q) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-500 mb-2">
            <span>Question {current + 1} of {questions.length}</span>
            <span>Score: {score}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-indigo-600 h-2 rounded-full transition-all"
              style={{ width: `${((current + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <p className="text-xs font-medium text-indigo-500 uppercase mb-3">{topic} • {difficulty}</p>
          <h2 className="text-xl font-bold text-gray-800 mb-6">{q.question}</h2>

          <div className="space-y-3">
            {q.options.map((option) => {
              let style = 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50'
              if (selected) {
                if (option === q.correct) style = 'border-green-500 bg-green-50'
                else if (option === selected) style = 'border-red-400 bg-red-50'
                else style = 'border-gray-200 opacity-50'
              }
              return (
                <button
                  key={option}
                  onClick={() => handleAnswer(option)}
                  className={`w-full text-left px-5 py-4 rounded-xl border-2 transition font-medium text-gray-700 ${style}`}
                >
                  {option}
                </button>
              )
            })}
          </div>

          {selected && (
            <div className={`mt-4 p-4 rounded-xl text-sm ${selected === q.correct ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
              <strong>{selected === q.correct ? '✅ Correct!' : '❌ Wrong!'}</strong>
              <p className="mt-1">{q.explanation}</p>
            </div>
          )}

          {selected && (
            <button
              onClick={handleNext}
              className="w-full mt-4 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition"
            >
              {current + 1 < questions.length ? 'Next Question →' : 'See Results 🎯'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}