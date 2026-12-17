
'use client';

import { useEffect, useState } from 'react';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';

import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ExpenseCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    active: true
  });

  const nameRef = useMarathiInput(setFormData, 'name');
  const descriptionRef = useMarathiInput(setFormData, 'description');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch expense categories from MongoDB
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `${API_URL}/api/expense-categories`,
        {
          method: 'GET',
          credentials: 'include'
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'खर्चाचे प्रकार मिळवता आले नाहीत.'
        );
      }

      setCategories(data.expenseCategories || []);

    } catch (err) {
      setError(err.message || 'काहीतरी चूक झाली.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Open Add Modal
  const openAddModal = () => {
    setEditingItem(null);

    setFormData({
      name: '',
      description: '',
      active: true
    });

    setMessage('');
    setError('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (item) => {
    setEditingItem(item);

    setFormData({
      name: item.name,
      description: item.description || '',
      active: item.active
    });

    setMessage('');
    setError('');
    setIsModalOpen(true);
  };

  // Add or Update Expense Category
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setMessage('');

      const isEditing = Boolean(editingItem);

      const url = isEditing
        ? `${API_URL}/api/expense-categories/${editingItem._id}`
        : `${API_URL}/api/expense-categories`;

      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim(),
          active: formData.active
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'खर्चाचा प्रकार जतन करता आला नाही.'
        );
      }

      setIsModalOpen(false);
      setEditingItem(null);

      setMessage(
        isEditing
          ? 'खर्चाचा प्रकार यशस्वीरित्या अपडेट झाला.'
          : 'नवीन खर्चाचा प्रकार यशस्वीरित्या जोडला.'
      );

      await fetchCategories();

    } catch (err) {
      setError(err.message || 'काहीतरी चूक झाली.');
    } finally {
      setSaving(false);
    }
  };

  // Delete Expense Category
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'तुम्हाला हा खर्चाचा प्रकार खरोखर हटवायचा आहे का?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setMessage('');

      const response = await fetch(
        `${API_URL}/api/expense-categories/${id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || 'खर्चाचा प्रकार हटवता आला नाही.'
        );
      }

      setMessage('खर्चाचा प्रकार यशस्वीरित्या हटवला.');

      await fetchCategories();

    } catch (err) {
      setError(err.message || 'काहीतरी चूक झाली.');
    }
  };

  return (
    <>
      <Header />

      <div className="flex min-h-screen bg-orange-50/30">
        <Sidebar />

        <main className="flex-1 min-w-0 p-4 md:p-6">
          <div className="bg-white rounded-2xl shadow-sm border border-orange-100 p-6 space-y-5">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="text-2xl font-bold text-gray-900">
                खर्चाचे प्रकार
              </h1>

              <button
                onClick={openAddModal}
                className="inline-flex items-center gap-2 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                नवीन खर्चाचा प्रकार
              </button>
            </div>

            {/* Success Message */}
            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                {message}
              </div>
            )}

            {/* Error Message */}
            {error && !isModalOpen && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto border border-orange-100 rounded-xl">
              <table className="w-full text-left border-collapse">

                <thead>
                  <tr className="bg-[#FBECE0] text-gray-800 text-sm font-bold">
                    <th className="py-3 px-4">क्र.</th>
                    <th className="py-3 px-4">खर्चाच्या प्रकाराचे नाव</th>
                    <th className="py-3 px-4">वर्णन</th>
                    <th className="py-3 px-4">स्थिती</th>
                    <th className="py-3 px-4 text-center">कार्यवाही</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 text-sm">

                  {loading ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-500">
                        खर्चाचे प्रकार लोड होत आहेत...
                      </td>
                    </tr>
                  ) : categories.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-gray-500">
                        कोणतेही खर्चाचे प्रकार उपलब्ध नाहीत.
                      </td>
                    </tr>
                  ) : (
                    categories.map((item, idx) => (
                      <tr key={item._id} className="hover:bg-orange-50/40">

                        <td className="py-3 px-4 font-medium">
                          {idx + 1}
                        </td>

                        <td className="py-3 px-4 font-semibold text-gray-900">
                          {item.name}
                        </td>

                        <td className="py-3 px-4 text-gray-700">
                          {item.description || '—'}
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${item.active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-600'
                              }`}
                          >
                            {item.active ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                सक्रिय
                              </>
                            ) : (
                              'निष्क्रिय'
                            )}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex justify-center gap-2">

                            <button
                              onClick={() => openEditModal(item)}
                              title="संपादित करा"
                              className="p-1.5 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => handleDelete(item._id)}
                              title="हटवा"
                              className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>

            {/* Add / Edit Modal */}
            {isModalOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

                <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-orange-200">

                  <div className="flex items-center justify-between mb-4">

                    <h2 className="text-xl font-bold text-gray-900">
                      {editingItem
                        ? 'खर्चाचा प्रकार संपादित करा'
                        : 'नवीन खर्चाचा प्रकार जोडा'}
                    </h2>

                    <button
                      onClick={() => setIsModalOpen(false)}
                      className="text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>

                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm mb-4">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSave} className="space-y-4">

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        खर्चाच्या प्रकाराचे नाव *
                      </label>

                      <input
                        ref={nameRef}
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            name: e.target.value
                          })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">
                        वर्णन
                      </label>

                      <input
                        ref={descriptionRef}
                        type="text"
                        maxLength={300}
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            description: e.target.value
                          })
                        }
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2 focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700">
                      <input
                        type="checkbox"
                        checked={formData.active}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            active: e.target.checked
                          })
                        }
                        className="rounded text-orange-600 focus:ring-orange-500"
                      />
                      सक्रिय ठेवा
                    </label>

                    <div className="flex justify-end gap-2 pt-3">

                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        disabled={saving}
                        className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 font-semibold text-sm cursor-pointer disabled:opacity-50"
                      >
                        रद्द करा
                      </button>

                      <button
                        type="submit"
                        disabled={saving}
                        className="px-4 py-2 rounded-lg bg-[#E65C19] hover:bg-[#cc4e12] text-white font-semibold text-sm cursor-pointer disabled:opacity-50"
                      >
                        {saving ? 'जतन होत आहे...' : 'जतन करा'}
                      </button>

                    </div>

                  </form>

                </div>
              </div>
            )}

          </div>
        </main>
      </div>
    </>
  );
}
