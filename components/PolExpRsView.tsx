

import React from 'react';
import { Database, GenericRecord } from '../types';
import * as XLSX from 'xlsx';

interface PolExpRsViewProps {
    db: Database;
    onAdd: () => void;
    onUpdate: (updatedDb: Database) => void;
    onDelete: (index: number) => void;
}

const PolExpRsView: React.FC<PolExpRsViewProps> = ({ db, onAdd, onUpdate, onDelete }) => {
    // Months keys matching schema
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    // Labels for Display
    const monthLabels = ['Jan-25', 'Feb-25', 'Mar-25', 'Apr-25', 'May-25', 'Jun-25', 'Jul-25', 'Aug-25', 'Sep-25', 'Oct-25', 'Nov-25', 'Dec-25'];

    const handleInputChange = (index: number, field: string, value: string) => {
        const newData = [...(db.pol_exp_rs || [])];
        if (months.includes(field)) {
            newData[index] = { ...newData[index], [field]: parseFloat(value) || 0 };
        } else {
            newData[index] = { ...newData[index], [field]: value };
        }
        onUpdate({ ...db, pol_exp_rs: newData });
    };

    // Prepare data with row totals
    const dataWithTotals = (db.pol_exp_rs || []).map((row, index) => {
        let total = 0;
        months.forEach(m => {
            total += Number(row[m] || 0);
        });
        return { ...row, total, originalIndex: index } as GenericRecord & { total: number; originalIndex: number };
    });

    // Column totals
    const colTotals: Record<string, number> = {};
    months.forEach(m => colTotals[m] = 0);
    let grandTotalSum = 0;

    dataWithTotals.forEach(row => {
        months.forEach(m => {
            colTotals[m] += Number(row[m] || 0);
        });
        grandTotalSum += row.total;
    });

    const handleExportExcel = () => {
        const exportData = dataWithTotals.map((row, i) => {
            const rowData: any = {
                "Sr No": i + 1,
                "Type of Veh": row.type_of_veh,
                "Reg #": row.reg_no,
                "Name of Offr / User": row.officer
            };
            monthLabels.forEach((label, idx) => {
                rowData[label] = row[months[idx]] || 0;
            });
            rowData["Total"] = row.total;
            return rowData;
        });

        // Totals Row
        const totalRow: any = {
            "Sr No": "",
            "Type of Veh": "",
            "Reg #": "TOTAL",
            "Name of Offr / User": ""
        };
        monthLabels.forEach((label, idx) => {
            totalRow[label] = colTotals[months[idx]];
        });
        totalRow["Total"] = grandTotalSum;
        
        exportData.push(totalRow);

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "POL_Rs");
        XLSX.writeFile(wb, "POL_Rs.xlsx");
    };

    return (
        <div id="view-pol-exp-rs" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
                <div className="flex justify-between items-center mb-4 no-print flex-shrink-0">
                    <h5 className="text-xl font-bold text-ncp-primary">POL (Rs)</h5>
                    <div className="flex gap-2">
                        <button className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition shadow-sm" onClick={handleExportExcel}>
                            <i className="fas fa-file-excel me-2"></i> Export Excel
                        </button>
                        <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition shadow-sm" onClick={onAdd}>
                            <i className="fas fa-plus me-2"></i> Add Record
                        </button>
                    </div>
                </div>

                <div className="overflow-auto border border-gray-200 rounded-lg" style={{ maxHeight: '75vh' }}>
                    <table className="w-full text-xs text-left border-collapse relative">
                        <thead className="sticky top-0 z-20 shadow-md">
                            <tr className="bg-gray-100 text-slate-700 uppercase font-bold tracking-wider">
                                <th className="border border-gray-300 p-2 min-w-[50px] text-center sticky top-0 bg-gray-100 z-10">Sr No</th>
                                <th className="border border-gray-300 p-2 min-w-[120px] sticky top-0 bg-gray-100 z-10">Type of Veh</th>
                                <th className="border border-gray-300 p-2 min-w-[100px] sticky top-0 bg-gray-100 z-10">Reg #</th>
                                <th className="border border-gray-300 p-2 min-w-[150px] sticky top-0 bg-gray-100 z-10">Name of Offr / User</th>
                                {monthLabels.map(m => (
                                    <th key={m} className="border border-gray-300 p-2 min-w-[80px] text-center sticky top-0 bg-gray-100 z-10">{m}</th>
                                ))}
                                <th className="border border-gray-300 p-2 min-w-[100px] text-center bg-gray-200 sticky top-0 z-10">Total</th>
                                <th className="border border-gray-300 p-2 min-w-[60px] text-center no-print sticky top-0 bg-gray-100 z-10">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {dataWithTotals.length === 0 ? (
                                <tr><td colSpan={17} className="p-8 text-center text-gray-500 italic">No records found. Click "Add Record" to begin.</td></tr>
                            ) : (
                                dataWithTotals.map((row, i) => (
                                    <tr key={i} className="hover:bg-yellow-50 transition-colors">
                                        <td className="border border-gray-300 p-2 text-center text-gray-500">{i + 1}</td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none" 
                                                value={row.type_of_veh || ''} onChange={e => handleInputChange(row.originalIndex, 'type_of_veh', e.target.value)} />
                                        </td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none text-center font-bold" 
                                                value={row.reg_no || ''} onChange={e => handleInputChange(row.originalIndex, 'reg_no', e.target.value)} />
                                        </td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none" 
                                                value={row.officer || ''} onChange={e => handleInputChange(row.originalIndex, 'officer', e.target.value)} />
                                        </td>
                                        {months.map(m => (
                                            <td key={m} className="border border-gray-300 p-0">
                                                <input 
                                                    type="number" 
                                                    className="w-full p-2 text-center bg-transparent focus:bg-white outline-none"
                                                    value={row[m] || ''}
                                                    onChange={e => handleInputChange(row.originalIndex, m, e.target.value)}
                                                />
                                            </td>
                                        ))}
                                        <td className="border border-gray-300 p-2 text-center font-bold bg-gray-50">{row.total.toLocaleString()}</td>
                                        <td className="border border-gray-300 p-2 text-center no-print">
                                            <button className="text-red-500 hover:text-red-700 p-1" onClick={() => onDelete(row.originalIndex)}><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300 sticky bottom-0 z-20 shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
                            <tr>
                                <td colSpan={4} className="border border-gray-300 p-3 text-right uppercase tracking-wider text-slate-600">Total</td>
                                {months.map(m => (
                                    <td key={m} className="border border-gray-300 p-3 text-center text-slate-700">{colTotals[m] > 0 ? colTotals[m].toLocaleString() : '-'}</td>
                                ))}
                                <td className="border border-gray-300 p-3 text-center text-ncp-primary">{grandTotalSum.toLocaleString()}</td>
                                <td className="border border-gray-300 p-3 no-print"></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PolExpRsView;