import { Routes, Route } from 'react-router-dom'
import AudienceView from './components/AudienceView'
import PerformerView from './components/PerformerView'
import AdminControl from './components/AdminControl'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<AudienceView />} />
      <Route path="/performer" element={<PerformerView />} />
      <Route path="/admin" element={<AdminControl />} />
    </Routes>
  )
}

export default App

