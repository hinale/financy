import { Navigate, Route, Routes } from 'react-router-dom'
import { StyleGuidePage } from '@/pages/style-guide'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<StyleGuidePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
