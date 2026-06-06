const STEPS = [
  { id: 1, label: 'Input Article', description: 'Paste KB content' },
  { id: 2, label: 'Generate Tags', description: 'AI extraction' },
  { id: 3, label: 'Review Tags', description: 'Curator edits' },
  { id: 4, label: 'Approve', description: 'Confirm tag set' },
  { id: 5, label: 'Insert Tags', description: 'YAML frontmatter' },
  { id: 6, label: 'Export', description: 'Copy or download' },
] as const

interface WorkflowStepsProps {
  currentStep: number
}

export default function WorkflowSteps({ currentStep }: WorkflowStepsProps) {
  return (
    <nav aria-label="Workflow progress" className="space-y-1">
      <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workflow
      </p>
      <ol className="space-y-1">
        {STEPS.map((step) => {
          const isActive = step.id === currentStep
          const isComplete = step.id < currentStep

          return (
            <li key={step.id}>
              <div
                className={`flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                  isActive
                    ? 'bg-blue-600/10 ring-1 ring-blue-600/20'
                    : isComplete
                      ? 'opacity-80'
                      : 'opacity-50'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : isComplete
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isComplete ? '✓' : step.id}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      isActive ? 'text-blue-900' : 'text-slate-700'
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="text-xs text-slate-500">{step.description}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
