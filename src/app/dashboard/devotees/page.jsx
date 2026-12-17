
'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    Search,
    UserPlus,
    Pencil,
    Trash2,
    Filter,
    FileSpreadsheet,
    ChevronDown,
    Users,
    MapPin,
    Building2,
    Flag,
    CalendarDays,
    RotateCcw,
    X,
} from 'lucide-react';

import Sidebar from '@/app/components/Sidebar';
import Header from '@/app/components/Header';
import useMarathiInput from '@/en-mrHooks/useMarathiInput';

const initialFilters = {
    gender: '',
    city: '',
    taluka: '',
    district: '',
    state: '',
    type: '',
    membership: '',
    listFilter: 'सर्व भक्त',
    dateFrom: '',
    dateTo: '',
};

const inputClass =
    'w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-200';

const normalizeSearchText = (value = '') => {
    return String(value)
        .normalize('NFC')
        .trim()
        .toLocaleLowerCase('mr');
};

function FilterSection({ number, icon: Icon, title, children }) {
    return (
        <div className="rounded-lg border border-orange-100 bg-white p-2.5">
            <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-900">
                    {number}
                </span>
                <Icon className="h-4 w-4 shrink-0 text-red-900" />
                <h3 className="text-sm font-bold text-red-950">{title}</h3>
            </div>
            {children}
        </div>
    );
}

function FilterSelect({ value, onChange, options, placeholder }) {
    return (
        <select
            className={inputClass}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        >
            <option value="">{placeholder}</option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}

export default function Devotees() {
    const [query, setQuery] = useState('');

    const setSearchForm = useCallback((updater) => {
        setQuery((prevQuery) => updater({ search: prevQuery }).search);
    }, []);

    const searchRef = useMarathiInput(setSearchForm, 'search');

    const [devotees, setDevotees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState(initialFilters);
    const [currentPage, setCurrentPage] = useState(1);

    const dynamicFilterOptions = useMemo(() => {
        const fields = [
            'gender',
            'city',
            'taluka',
            'district',
            'state',
            'type',
            'membership',
        ];

        return Object.fromEntries(
            fields.map((field) => [
                field,
                [
                    ...new Set(
                        devotees
                            .map((devotee) => devotee[field]?.trim())
                            .filter(Boolean)
                    ),
                ].sort((a, b) => a.localeCompare(b, 'mr')),
            ])
        );
    }, [devotees]);

    const pageSize = 8;

    // Fetch devotees from MongoDB
    useEffect(() => {
        const fetchDevotees = async () => {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/devotees`,
                    {
                        method: 'GET',
                        credentials: 'include',
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'भक्तांची माहिती मिळवता आली नाही.'
                    );
                }

                // Support the common API response formats
                const records = Array.isArray(data)
                    ? data
                    : data.devotees || data.data || data.results;

                if (!Array.isArray(records)) {
                    throw new Error('API कडून चुकीचा डेटा मिळाला.');
                }

                const formattedDevotees = records.map((devotee) => {
                    const createdDate = devotee.createdAt
                        ? new Date(devotee.createdAt)
                        : null;

                    const date =
                        createdDate && !isNaN(createdDate.getTime())
                            ? [
                                String(createdDate.getDate()).padStart(2, '0'),
                                String(createdDate.getMonth() + 1).padStart(2, '0'),
                                createdDate.getFullYear(),
                            ].join('-')
                            : '';

                    const dateISO =
                        createdDate && !isNaN(createdDate.getTime())
                            ? [
                                createdDate.getFullYear(),
                                String(createdDate.getMonth() + 1).padStart(2, '0'),
                                String(createdDate.getDate()).padStart(2, '0'),
                            ].join('-')
                            : '';

                    return {
                        id: devotee._id,
                        name: devotee.fullName || '',
                        mobile: devotee.mobile || '',
                        email: devotee.email || '',
                        address: devotee.address || '',
                        photo: devotee.photo || '',
                        date,
                        dateISO,

                        // Fields fetched from MongoDB
                        gender: devotee.gender || '',
                        city: devotee.city || '',
                        taluka: devotee.taluka || '',
                        district: devotee.district || '',
                        state: devotee.state || '',
                        type: devotee.type || '',
                        membership: devotee.membership || '',
                    };
                });

                setDevotees(formattedDevotees);
            } catch (err) {
                console.error('Fetch devotees error:', err);
                setError(err.message || 'काहीतरी चूक झाली.');
            } finally {
                setLoading(false);
            }
        };

        fetchDevotees();
    }, []);

    const updateFilter = (field, value) => {
        setFilters((prev) => ({
            ...prev,
            [field]: value,
        }));
        setCurrentPage(1);
    };

    const filtered = useMemo(() => {
        return devotees.filter((d) => {
            const searchText = normalizeSearchText(query);

            // Search by Marathi name or mobile number
            const searchMatch =
                normalizeSearchText(d.name).includes(searchText) ||
                d.mobile.includes(query.trim());

            // Seven dropdown filters
            const fieldMatches = [
                'gender',
                'city',
                'taluka',
                'district',
                'state',
                'type',
                'membership',
            ].every((field) => {
                if (!filters[field]) return true;

                return (
                    (d[field] || '').trim().toLowerCase() ===
                    filters[field].trim().toLowerCase()
                );
            });

            // List filter
            const listMatch =
                filters.listFilter === 'सर्व भक्त' ||
                d.type === filters.listFilter;

            // Registration date filtering
            const fromMatch =
                !filters.dateFrom ||
                !d.dateISO ||
                d.dateISO >= filters.dateFrom;

            const toMatch =
                !filters.dateTo ||
                !d.dateISO ||
                d.dateISO <= filters.dateTo;

            return (
                searchMatch &&
                fieldMatches &&
                listMatch &&
                fromMatch &&
                toMatch
            );
        });
    }, [devotees, query, filters]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    const paginatedDevotees = filtered.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const resetFilters = () => {
        setFilters(initialFilters);
        setQuery('');
        setCurrentPage(1);
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'तुम्हाला हा भक्त कायमचा हटवायचा आहे का?'
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/devotees/${id}`,
                {
                    method: 'DELETE',
                    credentials: 'include',
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'भक्त हटवता आला नाही.'
                );
            }

            // Remove devotee from frontend after successful deletion
            setDevotees((prev) =>
                prev.filter((d) => d.id !== id)
            );

            setCurrentPage(1);

            alert('भक्त यशस्वीरित्या हटवला!');
        } catch (error) {
            console.error('Delete devotee error:', error);
            alert(error.message || 'भक्त हटवताना त्रुटी आली.');
        }
    };

    const exportCSV = () => {
        const headers = [
            'क्र.',
            'भक्ताचे नाव',
            'मोबाईल नंबर',
            'पत्ता',
            'भक्त प्रकार',
            'सदस्यत्व प्रकार',
            'नोंदणी दिनांक',
        ];

        const rows = filtered.map((d, index) => [
            index + 1,
            d.name,
            d.mobile,
            d.address,
            d.type || 'उपलब्ध नाही',
            d.membership || 'उपलब्ध नाही',
            d.date,
        ]);

        const csvContent = [headers, ...rows]
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value ?? '').replace(/"/g, '""')}"`
                    )
                    .join(',')
            )
            .join('\n');

        const blob = new Blob(['\uFEFF' + csvContent], {
            type: 'text/csv;charset=utf-8;',
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.href = url;
        link.download = 'devotees-list.csv';
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Header />

            <div className="flex min-h-screen bg-orange-50/30">
                <Sidebar />

                <main className="min-w-0 flex-1 p-2 sm:p-4 md:p-6">
                    <div className="min-w-0 rounded-2xl border border-orange-100 bg-white p-3 shadow-sm space-y-4 sm:p-4 sm:space-y-5 md:p-6">

                        {/* Page Heading */}
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                                भक्तांची माहिती
                            </h1>

                            <Link
                                href="/dashboard/devotees/add"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E65C19] px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#cc4e12] sm:w-auto"
                            >
                                <UserPlus className="h-4 w-4" />
                                + नवीन भक्त जोडा
                            </Link>
                        </div>

                        {/* Search and Action Buttons */}
                        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap sm:gap-3">

                            <div className="relative col-span-2 min-w-0 w-full sm:col-span-1 sm:min-w-[240px] sm:flex-1">
                                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                                <input
                                    ref={searchRef}
                                    type="text"
                                    placeholder="नाव / मोबाईल नंबर शोधा..."
                                    value={query}
                                    onChange={(e) => {
                                        setQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full min-w-0 rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 outline-none focus:border-orange-500"
                                />
                            </div>

                            <select
                                value={filters.listFilter}
                                onChange={(e) =>
                                    updateFilter('listFilter', e.target.value)
                                }
                                className="w-full min-w-0 rounded-lg border border-gray-300 bg-white px-2 sm:px-3 py-2.5 text-sm outline-none focus:border-orange-500 sm:w-auto"
                            >
                                <option>सर्व भक्त</option>
                                <option>नियमित भक्त</option>
                                <option>आजीवन भक्त</option>
                                <option>सेवक भक्त</option>
                                <option>देणगीदार</option>
                                <option>विशेष भक्त</option>
                            </select>

                            <button
                                type="button"
                                onClick={() => setShowFilters((prev) => !prev)}
                                className={`inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-lg border px-3 sm:px-4 py-2.5 text-sm font-semibold transition ${showFilters
                                    ? 'border-red-900 bg-red-900 text-white'
                                    : 'border-orange-200 bg-orange-50 text-red-950 hover:bg-orange-100'
                                    }`}
                            >
                                <Filter className="h-4 w-4 shrink-0" />
                                फिल्टर
                                <ChevronDown
                                    className={`h-4 w-4 shrink-0 transition-transform ${showFilters ? 'rotate-180' : ''
                                        }`}
                                />
                            </button>

                            <button
                                type="button"
                                onClick={exportCSV}
                                className="inline-flex w-full sm:w-auto justify-center items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 sm:px-4 py-2.5 text-sm font-semibold text-green-800 hover:bg-green-100"
                            >
                                <FileSpreadsheet className="h-4 w-4 shrink-0" />
                                एक्सेल निर्यात
                            </button>
                        </div>

                        {/* Filter Panel */}
                        {showFilters && (
                            <div className="flex justify-start sm:justify-end">
                                <div className="w-full min-w-0 max-w-[360px] rounded-xl border border-orange-200 bg-[#fffaf5] p-3 shadow-md">

                                    <div className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-red-900 px-3 py-2.5 text-white">
                                        <h2 className="flex min-w-0 items-center gap-2 text-sm font-bold">
                                            <ChevronDown className="h-4 w-4 shrink-0" />
                                            सर्व ड्रॉपडाउन (Dropdown) पर्याय
                                        </h2>

                                        <button
                                            type="button"
                                            onClick={() => setShowFilters(false)}
                                            title="Close filters"
                                            className="shrink-0 rounded p-1 hover:bg-red-800"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <div className="max-h-[min(650px,60dvh)] space-y-2 overflow-y-auto pr-1">

                                        {/* 1 Gender */}
                                        <FilterSection
                                            number="1"
                                            icon={Users}
                                            title="लिंग (Gender)"
                                        >
                                            <FilterSelect
                                                value={filters.gender}
                                                onChange={(v) => updateFilter('gender', v)}
                                                options={dynamicFilterOptions.gender}
                                                placeholder="सर्व लिंग"
                                            />
                                        </FilterSection>

                                        {/* 2 City */}
                                        <FilterSection
                                            number="2"
                                            icon={MapPin}
                                            title="शहर / गाव (City/Village)"
                                        >
                                            <FilterSelect
                                                value={filters.city}
                                                onChange={(v) => updateFilter('city', v)}
                                                options={dynamicFilterOptions.city}
                                                placeholder="सर्व शहरे / गावे"
                                            />
                                        </FilterSection>

                                        {/* 3 Taluka */}
                                        <FilterSection
                                            number="3"
                                            icon={Building2}
                                            title="तालुका (Taluka)"
                                        >
                                            <FilterSelect
                                                value={filters.taluka}
                                                onChange={(v) => updateFilter('taluka', v)}
                                                options={dynamicFilterOptions.taluka}
                                                placeholder="सर्व तालुके"
                                            />
                                        </FilterSection>

                                        {/* 4 District */}
                                        <FilterSection
                                            number="4"
                                            icon={MapPin}
                                            title="जिल्हा (District)"
                                        >
                                            <FilterSelect
                                                value={filters.district}
                                                onChange={(v) => updateFilter('district', v)}
                                                options={dynamicFilterOptions.district}
                                                placeholder="सर्व जिल्हे"
                                            />
                                        </FilterSection>

                                        {/* 5 State */}
                                        <FilterSection
                                            number="5"
                                            icon={Flag}
                                            title="राज्य (State)"
                                        >
                                            <FilterSelect
                                                value={filters.state}
                                                onChange={(v) => updateFilter('state', v)}
                                                options={dynamicFilterOptions.state}
                                                placeholder="सर्व राज्ये"
                                            />
                                        </FilterSection>

                                        {/* 6 Devotee Type */}
                                        <FilterSection
                                            number="6"
                                            icon={Users}
                                            title="भक्त प्रकार (Devotee Type)"
                                        >
                                            <FilterSelect
                                                value={filters.type}
                                                onChange={(v) => updateFilter('type', v)}
                                                options={dynamicFilterOptions.type}
                                                placeholder="सर्व भक्त प्रकार"
                                            />
                                        </FilterSection>

                                        {/* 7 Membership */}
                                        <FilterSection
                                            number="7"
                                            icon={Users}
                                            title="सदस्यत्व प्रकार (Membership Type)"
                                        >
                                            <FilterSelect
                                                value={filters.membership}
                                                onChange={(v) => updateFilter('membership', v)}
                                                options={dynamicFilterOptions.membership}
                                                placeholder="सर्व सदस्यत्व प्रकार"
                                            />
                                        </FilterSection>

                                        {/* 8 List Filter */}
                                        <FilterSection
                                            number="8"
                                            icon={Filter}
                                            title="सर्व भक्त (List Filter)"
                                        >
                                            <FilterSelect
                                                value={filters.listFilter}
                                                onChange={(v) => updateFilter('listFilter', v)}
                                                options={[
                                                    'सर्व भक्त',
                                                    'नियमित भक्त',
                                                    'आजीवन भक्त',
                                                    'देणगीदार',
                                                    'सेवक भक्त',
                                                    'विशेष भक्त',
                                                ]}
                                                placeholder="सर्व भक्त"
                                            />
                                        </FilterSection>

                                        {/* 9 Date Filter */}
                                        <FilterSection
                                            number="9"
                                            icon={CalendarDays}
                                            title="नोंदणी दिनांक (Date Filter)"
                                        >
                                            <div className="space-y-2">
                                                <div>
                                                    <label className="mb-1 block text-xs font-medium text-gray-600">
                                                        पासून (From)
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={filters.dateFrom}
                                                        onChange={(e) =>
                                                            updateFilter('dateFrom', e.target.value)
                                                        }
                                                        className={inputClass}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-1 block text-xs font-medium text-gray-600">
                                                        पर्यंत (To)
                                                    </label>
                                                    <input
                                                        type="date"
                                                        value={filters.dateTo}
                                                        onChange={(e) =>
                                                            updateFilter('dateTo', e.target.value)
                                                        }
                                                        className={inputClass}
                                                    />
                                                </div>
                                            </div>
                                        </FilterSection>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={resetFilters}
                                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-red-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-950"
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                        सर्व फिल्टर रिसेट करा
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Devotees Table */}
                        <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-orange-100">
                            <table className="w-full min-w-[850px] border-collapse text-left">
                                <thead>
                                    <tr className="bg-[#FBECE0] text-sm font-bold text-gray-800">
                                        <th className="px-4 py-3">क्र.</th>
                                        <th className="px-4 py-3">भक्ताचे नाव</th>
                                        <th className="px-4 py-3">मोबाईल नंबर</th>
                                        <th className="px-4 py-3">पत्ता</th>
                                        <th className="px-4 py-3">भक्त प्रकार</th>
                                        <th className="px-4 py-3">सदस्यत्व प्रकार</th>
                                        <th className="px-4 py-3">नोंदणी दिनांक</th>
                                        <th className="px-4 py-3 text-center">कार्यवाही</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="8" className="px-4 py-8 text-center text-gray-500">
                                                भक्तांची माहिती लोड होत आहे...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="8" className="px-4 py-8 text-center text-red-600">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : paginatedDevotees.length > 0 ? (
                                        paginatedDevotees.map((devotee, idx) => (
                                            <tr
                                                key={devotee.id}
                                                className="hover:bg-orange-50/40"
                                            >
                                                <td className="px-4 py-3 font-medium">
                                                    {(currentPage - 1) * pageSize + idx + 1}
                                                </td>

                                                <td className="px-4 py-3 font-semibold text-gray-900">
                                                    {devotee.name}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {devotee.mobile}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {devotee.address || '-'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {devotee.type || '-'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {devotee.membership || '-'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    {devotee.date || '-'}
                                                </td>

                                                <td className="px-4 py-3">
                                                    <div className="flex justify-center gap-2">
                                                        <Link
                                                            href={`/dashboard/devotees/${devotee.id}`}
                                                            title="Edit"
                                                            className="rounded-md bg-orange-100 p-1.5 text-orange-700 hover:bg-orange-200"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            title="Delete"
                                                            onClick={() => handleDelete(devotee.id)}
                                                            className="cursor-pointer rounded-md bg-red-100 p-1.5 text-red-700 hover:bg-red-200"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="px-4 py-8 text-center text-gray-500"
                                            >
                                                कोणतीही माहिती सापडली नाही.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Total Records and Pagination */}
                        <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                            <p className="font-semibold text-gray-700">
                                एकूण नोंदी : {filtered.length}
                            </p>

                            <div className="flex flex-wrap items-center gap-1">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() =>
                                        setCurrentPage((p) => Math.max(1, p - 1))
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    ‹
                                </button>

                                {Array.from(
                                    { length: totalPages },
                                    (_, i) => i + 1
                                ).map((page) => (
                                    <button
                                        type="button"
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`rounded-lg border px-3 py-1.5 ${currentPage === page
                                            ? 'border-red-900 bg-red-900 text-white'
                                            : 'border-gray-300 hover:bg-orange-50'
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() =>
                                        setCurrentPage((p) =>
                                            Math.min(totalPages, p + 1)
                                        )
                                    }
                                    className="rounded-lg border border-gray-300 px-3 py-1.5 hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    ›
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
