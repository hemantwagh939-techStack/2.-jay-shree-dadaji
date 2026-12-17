'use client';

import { useState, useEffect } from 'react';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function UsersPage() {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(`${API_URL}/api/employees`, {
                    method: 'GET',
                    credentials: 'include',
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || 'Unable to fetch employees');
                }

                setUsers(result.employees || []);

            } catch (error) {
                console.error('Fetch employees error:', error);
                setError(error.message || 'Unable to fetch employees');
            } finally {
                setLoading(false);
            }
        };

        fetchEmployees();
    }, []);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        role: 'सहाय्यक',
        mobile: '',
        active: true,
    });

    const nameInputRef = useMarathiInput(setFormData, 'name');

    const [saving, setSaving] = useState(false);

    const openAddModal = () => {
        setEditingUser(null);
        setFormData({ name: '', role: 'सहाय्यक', mobile: '', active: true });
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            role: user.role,
            mobile: user.mobile,
            active: user.active,
        });
        setIsModalOpen(true);
    };


    const handleSave = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError('');

            const url = editingUser
                ? `${API_URL}/api/employees/${editingUser._id}`
                : `${API_URL}/api/employees`;

            const response = await fetch(url, {
                method: editingUser ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(formData),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to save employee');
            }

            if (editingUser) {
                setUsers((prev) =>
                    prev.map((user) =>
                        user._id === editingUser._id ? result.employee : user
                    )
                );
            } else {
                setUsers((prev) => [result.employee, ...prev]);
            }

            setIsModalOpen(false);

        } catch (error) {
            console.error('Save employee error:', error);
            setError(error.message || 'Unable to save employee');
        } finally {
            setSaving(false);
        }
    };


   const handleDelete = async (id) => {
    const confirmed = window.confirm('तुम्हाला हा कर्मचारी हटवायचा आहे का?');

    if (!confirmed) return;

    try {
        setError('');

        const response = await fetch(`${API_URL}/api/employees/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to delete employee');
        }

        setUsers((prev) => prev.filter((user) => user._id !== id));

    } catch (error) {
        console.error('Delete employee error:', error);
        setError(error.message || 'Unable to delete employee');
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
                            <h1 className="text-2xl font-bold text-gray-900">कर्मचारी व्यवस्थापन</h1>
                            <button
                                onClick={openAddModal}
                                className="inline-flex items-center gap-2 bg-[#E65C19] hover:bg-[#cc4e12] text-white px-4 py-2.5 rounded-lg font-semibold text-sm shadow cursor-pointer"
                            >
                                <Plus className="w-4 h-4" /> नवीन कर्मचारी
                            </button>
                        </div>

                        {/* Staff Table */}
                        <div className="overflow-x-auto border border-orange-100 rounded-xl">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#FBECE0] text-gray-800 text-sm font-bold">
                                        <th className="py-3 px-4">क्र.</th>
                                        <th className="py-3 px-4">कर्मचारी नाव</th>
                                        <th className="py-3 px-4">पदवी</th>
                                        <th className="py-3 px-4">मोबाईल नंबर</th>
                                        <th className="py-3 px-4">स्थिती</th>
                                        <th className="py-3 px-4 text-center">कार्यवाही</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="py-6 text-center text-gray-500">
                                                कर्मचारी माहिती लोड होत आहे...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="6" className="py-6 text-center text-red-600">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : users.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="py-6 text-center text-gray-500">
                                                कोणतेही कर्मचारी उपलब्ध नाहीत.
                                            </td>
                                        </tr>
                                    ) : (
                                        users.map((user, idx) => (
                                            <tr key={user._id} className="hover:bg-orange-50/40">
                                                <td className="py-3 px-4 font-medium">{idx + 1}</td>
                                                <td className="py-3 px-4 font-semibold text-gray-900">{user.name}</td>
                                                <td className="py-3 px-4 text-gray-700">{user.role}</td>
                                                <td className="py-3 px-4 text-gray-800">{user.mobile}</td>
                                                <td className="py-3 px-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold ${user.active
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-gray-100 text-gray-600'
                                                            }`}
                                                    >
                                                        {user.active ? (
                                                            <>
                                                                <Check className="w-3.5 h-3.5" /> सक्रिय
                                                            </>
                                                        ) : (
                                                            'निष्क्रिय'
                                                        )}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 flex justify-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(user)}
                                                        title="संपादित करा"
                                                        className="p-1.5 bg-orange-100 text-orange-700 rounded-md hover:bg-orange-200 cursor-pointer"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user._id)}
                                                        title="हटवा"
                                                        className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Add / Edit Staff Modal */}
                        {isModalOpen && (
                            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-orange-200">
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-xl font-bold text-gray-900">
                                            {editingUser ? 'कर्मचारी माहिती संपादित करा' : 'नवीन कर्मचारी जोडा'}
                                        </h2>
                                        <button
                                            onClick={() => setIsModalOpen(false)}
                                            className="text-gray-500 hover:text-gray-800 cursor-pointer"
                                        >
                                            <X className="w-5 h-5" />
                                        </button>
                                    </div>

                                    <form onSubmit={handleSave} className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                कर्मचारी नाव *
                                            </label>
                                            <input
                                                ref={nameInputRef}
                                                type="text"
                                                required
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 focus:outline-none focus:border-orange-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">पदवी *</label>
                                            <select
                                                value={formData.role}
                                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 bg-white focus:outline-none focus:border-orange-500"
                                            >
                                                <option value="व्यवस्थापक">व्यवस्थापक</option>
                                                <option value="लेखनिक">लेखनिक</option>
                                                <option value="कॅशियर">कॅशियर</option>
                                                <option value="सहाय्यक">सहाय्यक</option>
                                                 <option value="#"></option>
                                                <option value="#"></option>
                                                <option value="#"></option>
                                                <option value="#"></option>
                                                 <option value="#"></option>
                                                <option value="#"></option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                मोबाईल नंबर *
                                            </label>
                                            <input
                                                type="tel"
                                                required
                                                maxLength={10}
                                                pattern="[0-9]{10}"
                                                inputMode="numeric"
                                                value={formData.mobile}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                    setFormData({ ...formData, mobile: value });
                                                }}
                                                className="w-full border border-gray-300 rounded-lg px-3.5 py-2 focus:outline-none focus:border-orange-500"
                                            />
                                        </div>

                                        <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700">
                                            <input
                                                type="checkbox"
                                                checked={formData.active}
                                                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                                className="rounded text-orange-600 focus:ring-orange-500"
                                            />
                                            सक्रिय
                                        </label>

                                        <div className="flex justify-end gap-2 pt-3">
                                            <button
                                                type="button"
                                                onClick={() => setIsModalOpen(false)}
                                                className="px-4 py-2 rounded-lg bg-gray-200 text-gray-800 font-semibold text-sm cursor-pointer"
                                            >
                                                रद्द करा
                                            </button>
                                            <button
                                                disabled={saving}
                                                type="submit"
                                                className="px-4 py-2 rounded-lg bg-[#E65C19] text-white font-semibold text-sm cursor-pointer"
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