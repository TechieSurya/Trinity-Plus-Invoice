import React, { useState } from 'react';
import type { Control, UseFormRegister } from 'react-hook-form';
import { useFieldArray, useWatch } from 'react-hook-form';
import { Trash2, PlusCircle, LayoutGrid, CalendarDays, IndianRupee, ToggleLeft, ToggleRight } from 'lucide-react';
import type { InvoiceData } from '../types/invoiceTypes';

interface InvoiceTableProps {
    control: Control<InvoiceData>;
    register: UseFormRegister<InvoiceData>;
}

const InvoiceTable: React.FC<InvoiceTableProps> = ({ control, register }) => {
    const [isRentMode, setIsRentMode] = useState(false);

    const { fields, append, remove } = useFieldArray({
        control,
        name: "items",
    });

    const watchItems = useWatch({
        control,
        name: "items",
    });

    const newItem = () => ({
        id: crypto.randomUUID(),
        name: '',
        description: '',
        quantity: 1,
        unitPrice: 0,
        unit: 'Nos',
        days: isRentMode ? 1 : 0,
        taxPercent: 0,
        total: 0,
    });

    return (
        <div className="mt-8">
            {/* Header row with title, mode toggle, and add button */}
            <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
                <h3 className="text-lg font-bold text-secondary-900 flex items-center gap-2">
                    <LayoutGrid className="text-primary-500" size={20} />
                    Line Items
                </h3>

                <div className="flex items-center gap-3">
                    {/* Rate / Rent-per-Day Toggle */}
                    <button
                        type="button"
                        onClick={() => setIsRentMode(prev => !prev)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all shadow-sm ${
                            isRentMode
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-200'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-400 hover:text-indigo-600'
                        }`}
                    >
                        {isRentMode
                            ? <><ToggleRight size={16} /><CalendarDays size={14} /> Rent / Day Mode</>
                            : <><ToggleLeft size={16} /><IndianRupee size={14} /> Rate Mode</>
                        }
                    </button>

                    <button
                        type="button"
                        onClick={() => append(newItem())}
                        className="btn-secondary text-sm py-1.5"
                    >
                        <PlusCircle size={14} />
                        Add Item
                    </button>
                </div>
            </div>

            <div className="w-full overflow-x-auto border border-secondary-100 rounded-2xl bg-white shadow-sm transition-all hover:shadow-md">
                <table className="w-full text-sm text-left min-w-[540px]">
                    <thead className="text-xs font-bold text-secondary-500 uppercase tracking-widest bg-secondary-50/50 border-b border-secondary-100">
                        <tr>
                            <th className="px-4 py-3 min-w-[200px]">Item Details</th>
                            <th className="px-3 py-3 w-20 text-center">Qty</th>
                            <th className="px-3 py-3 w-20 text-center">Unit</th>
                            {isRentMode && (
                                <th className="px-3 py-3 w-20 text-center text-indigo-600">Days</th>
                            )}
                            <th className="px-3 py-3 w-28 text-right">
                                {isRentMode ? (
                                    <span className="text-indigo-600">Rent/Day (₹)</span>
                                ) : 'Rate (₹)'}
                            </th>
                            <th className="px-3 py-3 w-28 text-right">Amount (₹)</th>
                            <th className="px-3 py-3 w-10"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-50">
                        {fields.map((field, index) => {
                            const qty = watchItems[index]?.quantity || 0;
                            const rate = watchItems[index]?.unitPrice || 0;
                            const days = watchItems[index]?.days || 0;
                            const total = qty * rate * (isRentMode && days ? days : 1);

                            return (
                                <tr key={field.id} className="group hover:bg-slate-50/50 transition-colors duration-200">
                                    {/* Item name + description stacked */}
                                    <td className="px-4 py-4 align-top">
                                        <input
                                            {...register(`items.${index}.name` as const)}
                                            placeholder="Item name"
                                            className="w-full font-bold text-slate-900 bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 px-3 py-2 rounded-lg transition-all placeholder:font-normal placeholder:text-slate-400 text-sm shadow-sm mb-2"
                                        />
                                        <textarea
                                            {...register(`items.${index}.description` as const)}
                                            placeholder="Description (optional)"
                                            rows={1}
                                            className="w-full text-slate-500 bg-slate-50/50 border border-slate-100 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-400/10 px-3 py-1.5 rounded-lg transition-all text-xs resize-none placeholder:text-slate-400"
                                        />
                                    </td>

                                    {/* Qty */}
                                    <td className="px-3 py-4 text-center align-top">
                                        <input
                                            type="number"
                                            {...register(`items.${index}.quantity` as const, { valueAsNumber: true })}
                                            className="w-full text-center font-bold text-slate-700 bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 px-2 py-2 rounded-lg transition-all shadow-sm text-sm"
                                        />
                                    </td>

                                    {/* Unit */}
                                    <td className="px-3 py-4 text-center align-top">
                                        <input
                                            {...register(`items.${index}.unit` as const)}
                                            placeholder="Unit"
                                            className="w-full text-center text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 px-2 py-2 rounded-lg transition-all shadow-sm"
                                        />
                                    </td>

                                    {/* Days — only in Rent mode */}
                                    {isRentMode && (
                                        <td className="px-3 py-4 text-center align-top">
                                            <input
                                                type="number"
                                                {...register(`items.${index}.days` as const, { valueAsNumber: true })}
                                                placeholder="0"
                                                className="w-full text-center font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 px-2 py-2 rounded-lg transition-all shadow-sm text-sm"
                                            />
                                        </td>
                                    )}

                                    {/* Rate / Rent per Day */}
                                    <td className="px-3 py-4 align-top">
                                        <div className="relative group/input">
                                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold transition-colors group-focus-within/input:text-blue-500">₹</span>
                                            <input
                                                type="number"
                                                {...register(`items.${index}.unitPrice` as const, { valueAsNumber: true })}
                                                className="w-full text-right font-bold text-slate-900 bg-white border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 py-2 pl-6 pr-2 rounded-lg transition-all shadow-sm text-sm"
                                            />
                                        </div>
                                    </td>

                                    {/* Amount */}
                                    <td className="px-3 py-4 text-right align-top">
                                        <div className="px-2 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs text-right shadow-lg transform transition-transform group-hover:scale-[1.02] whitespace-nowrap">
                                            ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                        </div>
                                    </td>

                                    {/* Delete */}
                                    <td className="px-3 py-4 text-center align-top">
                                        <button
                                            type="button"
                                            onClick={() => remove(index)}
                                            className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white hover:bg-red-500 rounded-lg transition-all"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {fields.length === 0 && (
                    <div className="py-16 flex flex-col items-center justify-center gap-4 text-secondary-400">
                        <LayoutGrid size={40} className="opacity-20 animate-pulse" />
                        <p className="font-medium text-sm">No items yet</p>
                        <button
                            type="button"
                            onClick={() => append(newItem())}
                            className="px-5 py-2 bg-white border border-secondary-200 rounded-xl text-primary-600 hover:border-primary-500 transition-all font-bold text-sm shadow-sm"
                        >
                            Add First Item
                        </button>
                    </div>
                )}
            </div>

            {/* Mode hint */}
            <p className="mt-2 text-[11px] text-slate-400 font-medium ml-1">
                {isRentMode
                    ? '📅 Rent mode: Amount = Qty × Rent/Day × Days'
                    : '💰 Rate mode: Amount = Qty × Rate'}
            </p>
        </div>
    );
};

export default InvoiceTable;
