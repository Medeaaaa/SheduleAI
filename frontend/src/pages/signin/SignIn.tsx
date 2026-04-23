import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Sign in submitted:', { email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#DEE9F1' }}>
      <div className="w-full max-w-md px-8">
        <div className="bg-white rounded-2xl shadow-lg p-10">
          <div className="mb-8">
            <h1 className="mb-2" style={{ color: '#1a1a1a' }}>Welcome Back</h1>
            <p className="text-gray-600">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block mb-2" style={{ color: '#1a1a1a' }}>Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none transition-all"
                style={{ boxShadow: '0 0 0 0px transparent' }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px #8CFF56'; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = '0 0 0 0px transparent'; }}
              />
            </div>

            <div>
              <label htmlFor="password" className="block mb-2" style={{ color: '#1a1a1a' }}>Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Write your password"
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none transition-all"
                style={{ boxShadow: '0 0 0 0px transparent' }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px #8CFF56'; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = '0 0 0 0px transparent'; }}
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg transition-all duration-200 hover:shadow-lg"
              style={{ backgroundColor: '#4EF600', color: '#1a1a1a' }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#8CFF56'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4EF600'; }}
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/reg" className="transition-colors" style={{ color: '#4EF600' }}>
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}