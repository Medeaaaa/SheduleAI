import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate('/signin');
  };

  return (
    <div className="size-full overflow-auto" style={{ backgroundColor: '#DEE9F1' }}>
      <nav className="px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: '#4EF600' }}></div>
          <span className="text-xl" style={{ color: '#1a1a1a' }}>ScheduleAI</span>
        </div>
        <button
          onClick={handleNavigate}
          className="px-6 py-2 rounded-lg transition-all duration-200"
          style={{ backgroundColor: '#4EF600', color: '#1a1a1a' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#8CFF56'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4EF600'; }}
        >
          Get Started
        </button>
      </nav>

      <main className="px-8 py-20 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <div className="inline-block px-4 py-2 rounded-full mb-6" style={{ backgroundColor: '#BDFF9E' }}>
            <span className="text-sm" style={{ color: '#1a1a1a' }}>AI-Powered Scheduling</span>
          </div>
          <h1 className="mb-6 max-w-4xl mx-auto" style={{ fontSize: '4rem', lineHeight: '1.1', color: '#1a1a1a' }}>
            Smart Scheduling for Modern Education
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Build optimal schedules for universities and schools in minutes with AI. No conflicts, no stress.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-8 mb-20">
          {/* Feature 1 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center" style={{ backgroundColor: '#BDFF9E' }}>
              <svg className="w-6 h-6" fill="none" stroke="#1a1a1a" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="mb-3" style={{ color: '#1a1a1a' }}>Instant Generation</h3>
            <p className="text-gray-600">Generate complete schedules in seconds with our advanced AI algorithms</p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center" style={{ backgroundColor: '#BDFF9E' }}>
              <svg className="w-6 h-6" fill="none" stroke="#1a1a1a" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="mb-3" style={{ color: '#1a1a1a' }}>Zero Conflicts</h3>
            <p className="text-gray-600">Automatic conflict detection and resolution for teachers, rooms, and classes</p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center" style={{ backgroundColor: '#BDFF9E' }}>
              <svg className="w-6 h-6" fill="none" stroke="#1a1a1a" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <h3 className="mb-3" style={{ color: '#1a1a1a' }}>Smart Optimization</h3>
            <p className="text-gray-600">Optimize for teacher preferences, student workload, and facility usage</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-12 shadow-lg text-center">
          <h2 className="mb-4" style={{ color: '#1a1a1a' }}>Ready to transform your scheduling?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Join hundreds of schools and universities already using ScheduleAI
          </p>
          <button
            onClick={handleNavigate}
            className="px-10 py-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            style={{ backgroundColor: '#4EF600', color: '#1a1a1a' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#8CFF56'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4EF600'; }}
          >
            Get Started Today
          </button>
        </div>
      </main>
    </div>
  );
}