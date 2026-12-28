import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

const StyleGuidePage = lazy(() =>
  import('@/pages/style-guide').then((module) => ({ default: module.StyleGuidePage })),
)

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<StyleGuidePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
