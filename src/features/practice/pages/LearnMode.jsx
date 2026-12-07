import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useApp } from '../../../context/AppContext.jsx'
import DragMatch from '../../../components/UI/DragMatch.jsx'
import filterByCategory from '../../../utils/filterByCategory.js'

export default function LearnMode() {
    const { category: catParam } = useParams()
    const navigate = useNavigate()
    const { state, questionsData, setPractice } = useApp()
    // React Router already decodes route parameters.
    const category = catParam || ''
    const questions = useMemo(
        () => filterByCategory(questionsData, category),
        [questionsData, category]
    )
    const isReady = state.mode === 'practice'
        && state.category === category
        && state.practiceQuestions.length === questions.length
        && state.practiceQuestions.every((question, index) => question === questions[index])

    useEffect(() => {
        if (questions.length > 0 && !isReady) {
            setPractice(category, questions)
        }
    }, [category, questions, isReady, setPractice])

    if (questions.length === 0) {
        return (
            <div className="min-h-page flex items-center justify-center">
                <div className="text-center">
                    <p className="text-muted mb-4">No questions in this category yet.</p>
                    <button
                        className="px-4 py-2 rounded bg-action text-on-action hover:bg-action-hover"
                        onClick={() => navigate('/practice')}
                    >
                        Back
                    </button>
                </div>
            </div>
        )
    }

    // Never render an empty or stale session while its route is being initialized.
    if (!isReady) return null

    const q = state.practiceQuestions[state.currentQuestionIndex]
    return <PracticeQuestion key={`${category}:${q.id}`} question={q} />
}

function PracticeQuestion({ question: q }) {
    const navigate = useNavigate()
    const { state, nextQuestion, prevQuestion, toggleShowAnswer, answerQuestion } = useApp()
    const [selected, setSelected] = useState([])
    const [imgSrc, setImgSrc] = useState(
        q.hasImage ? (q.imagePath || `/question-${q.id}.png`) : ''
    )

    const options = q?.options ? Object.entries(q.options) : []
    const reveal = state.showAnswer
    const isDrag = q.type === 'drag-drop'
    const isMulti = !isDrag && Array.isArray(q.correctAnswer) && q.correctAnswer.length > 1

    const onImgError = () => {
        if (!imgSrc) return
        if (imgSrc.endsWith('.png')) setImgSrc(imgSrc.replace('.png', '.jpg'))
        else if (imgSrc.endsWith('.jpg')) setImgSrc(imgSrc.replace('.jpg', '.jpeg'))
        else if (imgSrc.endsWith('.jpeg')) setImgSrc(imgSrc.replace('.jpeg', '.webp'))
    }

    const handleSelect = (key) => {
        if (isDrag) return
        if (isMulti) {
            const exists = selected.includes(key)
            const next = exists ? selected.filter(k => k !== key) : [...selected, key]
            setSelected(next)
            answerQuestion(q.id, next)
        } else {
            const next = [key]
            setSelected(next)
            answerQuestion(q.id, next)
        }
    }

    const isCorrect = (key) => Array.isArray(q.correctAnswer) && q.correctAnswer.includes(key)

    return (
        <div className="min-h-page bg-canvas">
            <div className="max-w-3xl mx-auto px-6 py-8">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <button
                            className="px-3 py-1.5 rounded border border-line bg-surface text-sm hover:bg-canvas"
                            onClick={() => navigate('/practice')}
                        >
                            ← Back
                        </button>
                    </div>
                    <div className="text-sm text-secondary">
                        {state.currentQuestionIndex + 1} / {state.practiceQuestions.length}
                    </div>
                </div>

                <h2 className="text-lg font-semibold mb-4">{q.question}</h2>

                {q.hasImage && imgSrc && (
                    <div className="flex justify-center mb-4">
                        <img
                            src={imgSrc}
                            onError={onImgError}
                            alt={`Question ${q.id}`}
                            className="question-diagram max-h-72 object-contain"
                        />
                    </div>
                )}

                {!isDrag ? (
                    <div className="space-y-2">
                        {options.map(([key, text]) => {
                            const selectedThis = selected.includes(key)
                            const base = 'w-full text-left rounded border p-3 transition-colors'
                            let classes = 'border-line bg-surface hover:bg-canvas'
                            if (reveal) {
                                if (isCorrect(key)) classes = 'border-success-border bg-success-subtle'
                                else if (selectedThis) classes = 'border-danger-border bg-danger-subtle'
                            } else if (selectedThis) {
                                classes = 'border-info-border bg-info-subtle'
                            }
                            return (
                                <button
                                    key={key}
                                    className={`${base} ${classes}`}
                                    onClick={() => handleSelect(key)}
                                    disabled={reveal}
                                    aria-pressed={selectedThis}
                                >
                                    <span className="font-mono mr-2">{key}.</span>{text}
                                    {reveal && (isCorrect(key) || selectedThis) && (
                                        <span className="ml-2 text-xs font-semibold">
                                            {isCorrect(key) ? '✓ Correct' : '✕ Your answer'}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                ) : (
                    <div className="mt-2">
                        <DragMatch
                            pairs={q.pairs || []}
                            value={selected}
                            onChange={(tokens) => {
                                setSelected(tokens)
                                answerQuestion(q.id, tokens)
                            }}
                            reveal={reveal}
                            correctTokens={q.correctAnswer || []}
                        />
                    </div>
                )}

                <div className="mt-6 flex items-center gap-3">
                    <button
                        className="px-4 py-2 rounded border hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={prevQuestion}
                        disabled={state.currentQuestionIndex === 0}
                    >
                        Prev
                    </button>
                    <button
                        className="px-4 py-2 rounded border hover:bg-canvas disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={nextQuestion}
                        disabled={state.currentQuestionIndex >= state.practiceQuestions.length - 1}
                    >
                        Next
                    </button>
                    <button
                        className="ml-auto px-4 py-2 rounded bg-action text-on-action hover:bg-action-hover"
                        onClick={toggleShowAnswer}
                    >
                        {reveal ? 'Hide Answer' : 'Show Answer'}
                    </button>
                </div>

                {reveal && (
                    <div className="mt-6 rounded-lg border border-info-border bg-surface shadow-sm">
                        <div className="px-4 py-3 border-b border-info-border bg-info-subtle rounded-t-lg">
                            <div className="text-sm font-semibold text-info">Answer & Explanation</div>
                        </div>
                        <div className="px-4 py-4 space-y-3">
                            {isDrag && Array.isArray(q.correctAnswer) && q.correctAnswer.length > 0 && (
                                <div>
                                    <div className="text-sm font-medium text-secondary mb-2">Correct mapping</div>
                                    <ul className="text-sm text-ink list-disc pl-5">
                                        {q.correctAnswer.map((t, idx) => {
                                            const m = /^L(\d+):R(\d+)$/.exec(t)
                                            if (!m) return <li key={idx}>{t}</li>
                                            const l = Number(m[1])
                                            const r = Number(m[2])
                                            const left = q.pairs?.[l]?.left ?? `L${l}`
                                            const right = q.pairs?.[r]?.right ?? `R${r}`
                                            return (
                                                <li key={idx}>
                                                    {left} <span className="mx-1 text-muted">→</span> {right}
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </div>
                            )}
                            {q.explanation && (
                                <div>
                                    <div className="text-sm font-medium text-secondary mb-1">Explanation</div>
                                    <p className="text-sm leading-relaxed text-ink">{q.explanation}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}