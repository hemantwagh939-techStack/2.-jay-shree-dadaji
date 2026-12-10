'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';

const initialUsers = [
    { id: 1, name: 'सुमित जोशी', role: 'व्यवस्थापक', mobile: '9876543210', active: true },
    { id: 2, name: 'अमोल पाटील', role: 'लेखनिक', mobile: '9823456789', active: true },
    { id: 3, name: 'राहुल शिंदे', role: 'कॅशियर', mobile: '9765432109', active: true },
    { id: 4, name: 'रोहित कदम', role: 'सहाय्यक', mobile: '9890987654', active: true },
];

export default function UsersPage() {
    const [users, setUsers] = useState(initialUsers);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        role: 'सहाय्यक',
        mobile: '',
        active: true,
    });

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

    const handleSave = (e) => {
        e.preventDefault();
        if (editingUser) {
            setUsers(users.map((u) => (u.id === editingUser.id ? { ...u, ...formData } : u)));
        } else {
            setUsers([...users, { id: Date.now(), ...formData }]);
        }
        setIsModalOpen(false);
    };

    const handleDelete = (id) => {
        setUsers(users.filter((u) => u.id !== id));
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
                                    {users.map((user, idx) => (
                                        <tr key={user.id} className="hover:bg-orange-50/40">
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
                                                    onClick={() => handleDelete(user.id)}
                                                    title="हटवा"
                                                    className="p-1.5 bg-red-100 text-red-700 rounded-md hover:bg-red-200 cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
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
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                मोबाईल नंबर *
                                            </label>
                                            <input
                                                type="tel"
                                                required
                                                pattern="[0-9]{10}"
                                                value={formData.mobile}
                                                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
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
                                                type="submit"
                                                className="px-4 py-2 rounded-lg bg-[#E65C19] text-white font-semibold text-sm cursor-pointer"
                                            >
                                                जतन करा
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