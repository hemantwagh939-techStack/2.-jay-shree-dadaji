
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { easeInOut, motion } from 'motion/react';

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    remember: false
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrorMessage('');
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            username: formData.username,
            password: formData.password
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorMessage(
          data.message || 'लॉगिन अयशस्वी झाले. पुन्हा प्रयत्न करा.'
        );
        return;
      }

      // Login successful
      router.push('/dashboard');

    } catch (error) {
      console.error('Login error:', error);

      setErrorMessage(
        'सर्व्हरशी संपर्क होऊ शकला नाही. कृपया पुन्हा प्रयत्न करा.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-cover bg-center flex items-center justify-end px-6 md:px-24 relative">

      {/* Background overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-orange-950/30" />

      {/* Login Card */}
      <motion.div
        whileHover={{ rotateY: 360 }}
        transition={{ duration: 0.9, ease: easeInOut }}
        className="relative z-10 w-full max-w-md bg-[#FFFDF9]/95 backdrop-blur-sm rounded-3xl shadow-2xl border-2 border-pink-200 p-8 pt-14 mt-12"
      >

        {/* Temple Image */}
        <div className="absolute -top-14 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full bg-white p-1.5 shadow-lg border-2 border-pink-300 flex items-center justify-center overflow-hidden">

          <img
            src="/images/dadaji.png"
            alt="श्री दादाजी"
            className="w-full h-full object-cover rounded-full"
          />

        </div>

        {/* Title */}
        <div className="text-center mb-8 mt-2">

          <h1 className="text-3xl font-bold text-[#8B1E1E]">
            जय श्री दादाजी, सांगवी
          </h1>

          <p className="text-base font-medium text-gray-700 mt-1">
            देणगी व्यवस्थापन प्रणाली
          </p>

        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          {/* Username */}
          <div className="relative">

            <User className="w-5 h-5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              required
              placeholder="वापरकर्ता नाव"
              value={formData.username}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  username: e.target.value
                })
              }
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
            />

          </div>

          {/* Password */}
          <div className="relative">

            <Lock className="w-5 h-5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type={showPassword ? 'text' : 'password'}
              required
              placeholder="पासवर्ड"
              value={formData.password}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password: e.target.value
                })
              }
              className="w-full pl-11 pr-11 py-3 bg-white border border-gray-300 rounded-xl focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword
                ? <EyeOff className="w-5 h-5" />
                : <Eye className="w-5 h-5" />
              }
            </button>

          </div>

          {/* Remember & Forgot */}
          <div className="flex items-center justify-between text-sm">

            <label className="flex items-center gap-2 cursor-pointer text-gray-700">

              <input
                type="checkbox"
                checked={formData.remember}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    remember: e.target.checked
                  })
                }
                className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />

              मला लक्षात ठेवा

            </label>

            <span className="text-gray-400 font-medium cursor-not-allowed">
              पासवर्ड विसरलात?
            </span>

          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl p-3">
              {errorMessage}
            </div>
          )}

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#E65C19] to-[#C8430E] hover:from-[#d45012] hover:to-[#b33808] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-lg rounded-xl shadow-md transition-all cursor-pointer"
          >
            {loading ? 'लॉगिन होत आहे...' : 'लॉगिन'}
          </button>

        </form>

      </motion.div>

    </div>
  );
}
