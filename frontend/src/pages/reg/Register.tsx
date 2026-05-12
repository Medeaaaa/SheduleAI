import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../api';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(email, password);
      navigate('/signin');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#DEE9F1' }}>
      <div className="w-full max-w-md px-8">
        <div className="bg-white rounded-2xl shadow-lg p-10">
          <div className="mb-8">
            <h1 className="mb-2" style={{ color: '#1a1a1a' }}>Create Account</h1>
            <p className="text-gray-600">Join us today and get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block mb-2" style={{ color: '#1a1a1a' }}>Email</label>
              <input
                id="email"
                type="text"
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
                placeholder="Create a password"
                required
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none transition-all"
                style={{ boxShadow: '0 0 0 0px transparent' }}
                onFocus={(e) => { e.currentTarget.style.boxShadow = '0 0 0 2px #8CFF56'; }}
                onBlur={(e) => { e.currentTarget.style.boxShadow = '0 0 0 0px transparent'; }}
              />
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg transition-all duration-200 hover:shadow-lg disabled:opacity-60"
              style={{ backgroundColor: '#4EF600', color: '#1a1a1a' }}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = '#8CFF56'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4EF600'; }}
            >
              {loading ? 'Создаём...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/signin" className="transition-colors" style={{ color: '#4EF600' }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
