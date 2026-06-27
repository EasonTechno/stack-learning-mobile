import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Home, BookOpen, User } from 'lucide-react'
import { useStore } from '../store'

const BottomNav = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const recommended = useStore((state) => state.getRecommended())
  const isHome = location.pathname === '/'

  const navItems = [
    { to: '/', icon: Home, label: '首页' },
    { to: '/thoughts', icon: BookOpen, label: '思路' },
    { to: '/profile', icon: User, label: '我的' },
  ]

  const handleStartLearning = () => {
    if (recommended) {
      navigate('/study')
    } else {
      navigate('/create-session')
    }
  }

  return (
    <nav
      className="fixed inset-x-4 z-40"
      style={{
        bottom: 'calc(14px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="relative mx-auto h-[136px] max-w-[400px] rounded-[34px]">
        {isHome && (
          <button
            className="absolute inset-x-0 bottom-0 h-[136px] rounded-[34px] overflow-hidden active:scale-[0.995] transition-transform duration-150"
            style={{
              background: 'rgba(226, 229, 238, 0.78)',
              backdropFilter: 'blur(28px) saturate(1.25)',
              WebkitBackdropFilter: 'blur(28px) saturate(1.25)',
              border: '1px solid rgba(255, 255, 255, 0.68)',
              boxShadow: '0 18px 42px rgba(31, 35, 47, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
            }}
            onClick={handleStartLearning}
          >
            <div className="absolute inset-x-0 top-0 h-[64px] flex items-center justify-center text-[var(--text-secondary)] text-[16px] font-semibold tracking-[-0.01em]">
              {recommended ? '继续学习' : '开始新一轮学习'}
            </div>
          </button>
        )}

        <div
          className="absolute inset-x-0 bottom-0 h-[72px] rounded-[34px] px-3 flex items-center gap-2"
          style={{
            background: 'rgba(255, 255, 255, 0.70)',
            backdropFilter: 'blur(34px) saturate(1.5)',
            WebkitBackdropFilter: 'blur(34px) saturate(1.5)',
            border: '1px solid rgba(255, 255, 255, 0.88)',
            boxShadow: 'var(--shadow-glass)',
          }}
        >
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `h-12 flex-1 rounded-[24px] flex flex-col items-center justify-center gap-0.5 font-semibold text-[12px] transition-all duration-200 active:scale-[0.98] ${
                  isActive
                    ? 'text-[var(--text-brand)]'
                    : 'text-[var(--text-tertiary)]'
                }`
              }
              style={({ isActive }) => isActive ? {
                background: 'rgba(0, 122, 255, 0.12)',
              } : {}}
            >
              <Icon size={20} strokeWidth={2} />
              <span className="leading-[14px]">{label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default BottomNav
