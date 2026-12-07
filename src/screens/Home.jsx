import { Link } from 'react-router'
import { GraduationCap, ClipboardList } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-page flex items-center justify-center bg-canvas">
      <div className="max-w-xl w-full px-6 py-10 text-center">
        <h1 className="text-3xl font-bold mb-6">CCNA 200-301 Study</h1>
        <p className="text-secondary mb-10">Choose a mode to begin</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link to="/practice" className="group rounded-lg border border-line bg-surface p-6 hover:shadow-md transition">
            <div className="flex items-center justify-center gap-3">
              <GraduationCap className="text-info" />
              <span className="font-medium">Practice</span>
            </div>
            <p className="mt-2 text-sm text-muted">Learn by category with explanations</p>
          </Link>
          <Link to="/exam" className="group rounded-lg border border-line bg-surface p-6 hover:shadow-md transition">
            <div className="flex items-center justify-center gap-3">
              <ClipboardList className="text-success" />
              <span className="font-medium">Exam Simulation</span>
            </div>
            <p className="mt-2 text-sm text-muted">Timed exam-like experience</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
