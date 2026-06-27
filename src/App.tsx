import { Routes, Route, useLocation } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Thoughts from './pages/Thoughts'
import Profile from './pages/Profile'
import CreateSession from './pages/CreateSession'
import Study from './pages/Study'
import Complete from './pages/Complete'

function App() {
  const location = useLocation()

  const hideNavRoutes = ['/create-session', '/study', '/complete']
  const showNav = !hideNavRoutes.includes(location.pathname)

  return (
    <div className="min-h-screen relative">
      <div className="bg-particles">
        <div className="particle particle-1"></div>
        <div className="particle particle-2"></div>
        <div className="particle particle-3"></div>
        <div className="particle particle-4"></div>
      </div>
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/thoughts" element={<Thoughts />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/create-session" element={<CreateSession />} />
          <Route path="/study" element={<Study />} />
          <Route path="/complete" element={<Complete />} />
        </Routes>
        {showNav && <BottomNav />}
      </div>
    </div>
  )
}

export default App
