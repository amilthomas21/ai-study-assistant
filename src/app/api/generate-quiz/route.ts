import { NextRequest, NextResponse } from 'next/server'

const MODELS = [
  'deepseek/deepseek-chat-v3-0324:free',
  'mistralai/mistral-7b-instruct:free',
  'qwen/qwen2.5-7b-instruct:free',
  'google/gemma-3-4b-it:free',
  'meta-llama/llama-3.3-70b-instruct:free',
]

export async function POST(req: NextRequest) {
  const { topic, difficulty } = await req.json()

  const prompt = `Generate exactly 5 multiple choice questions about "${topic}" at ${difficulty} level.
Return ONLY a valid JSON array, no extra text, no markdown, no code blocks.
Format: [{"question": "...","options": ["A. ...","B. ...","C. ...","D. ..."],"correct": "A. ...","explanation": "..."}]`

  for (const model of MODELS) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'AI Study Assistant'
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7
        })
      })

      const data = await response.json()
      console.log(`Trying ${model}:`, data.error?.message || 'OK')

      if (!data.choices?.[0]) continue

      const text = data.choices[0].message.content
      const cleaned = text.replace(/```json|```/g, '').trim()
      const start = cleaned.indexOf('[')
      const end = cleaned.lastIndexOf(']')
      const questions = JSON.parse(cleaned.slice(start, end + 1))

      console.log('Success with model:', model)
      return NextResponse.json({ questions })

    } catch (e) {
      console.log(`Model ${model} failed:`, e)
      continue
    }
  }

  return NextResponse.json({ error: 'All models failed. Try again in a minute.' }, { status: 500 })
}