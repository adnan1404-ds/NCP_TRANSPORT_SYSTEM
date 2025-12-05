
import React from 'react';
import { Database, GenericRecord } from '../types';
import * as XLSX from 'xlsx';

interface PolUtilizedViewProps {
    db: Database;
    onAdd: () => void;
    onUpdate: (updatedDb: Database) => void;
    onDelete: (index: number) => void;
}

const PolUtilizedView: React.FC<PolUtilizedViewProps> = ({ db, onAdd, onUpdate, onDelete }) => {
    // Months keys
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    // Display labels
    const monthLabels = ['Jan-25', 'Feb-25', 'Mar-25', 'Apr-25', 'May-25', 'Jun-25', 'Jul-25', 'Aug-25', 'Sep-25', 'Oct-25', 'Nov-25', 'Dec-25'];

    const handleInputChange = (index: number, field: string, value: string) => {
        const newData = [...db.pol_utilized];
        // If it is one of the month fields or limit, parse as float
        if ([...months, 'limit'].includes(field)) {
            newData[index] = { ...newData[index], [field]: parseFloat(value) || 0 };
        } else {
            newData[index] = { ...newData[index], [field]: value };
        }
        onUpdate({ ...db, pol_utilized: newData });
    };

    // Prepare data with calculated fields
    const dataWithCalcs = db.pol_utilized.map((row, index) => {
        let total = 0;
        months.forEach(m => {
            total += Number(row[m] || 0);
        });
        const limit = Number(row.limit || 0);
        const balance = limit - total;
        return { ...row, total, balance, originalIndex: index } as GenericRecord & { total: number; balance: number; originalIndex: number };
    });

    // Column totals
    const colTotals: Record<string, number> = {};
    months.forEach(m => colTotals[m] = 0);
    let grandTotalSum = 0;
    let grandLimitSum = 0;
    let grandBalanceSum = 0;

    dataWithCalcs.forEach(row => {
        months.forEach(m => {
            colTotals[m] += Number(row[m] || 0);
        });
        grandTotalSum += row.total;
        grandLimitSum += Number(row.limit || 0);
        grandBalanceSum += row.balance;
    });

    const handleExportExcel = () => {
        const exportData = dataWithCalcs.map((row, i) => {
            const rowData: any = {
                "Sr No": i + 1,
                "Type of Veh": row.type_of_veh,
                "Name of Offr": row.officer,
                "Veh Reg #": row.reg_no,
                "Model": row.model,
                "Petrol": row.fuel_type // Using Petrol column for Fuel Type as requested
            };
            monthLabels.forEach((label, idx) => {
                rowData[label] = row[months[idx]] || 0;
            });
            rowData["Total"] = row.total;
            rowData["Limit"] = row.limit;
            rowData["Balance"] = row.balance;
            return rowData;
        });

        // Totals Row
        const totalRow: any = {
            "Sr No": "",
            "Type of Veh": "",
            "Name of Offr": "",
            "Veh Reg #": "TOTAL",
            "Model": "",
            "Petrol": ""
        };
        monthLabels.forEach((label, idx) => {
            totalRow[label] = colTotals[months[idx]];
        });
        totalRow["Total"] = grandTotalSum;
        totalRow["Limit"] = grandLimitSum;
        totalRow["Balance"] = grandBalanceSum;
        
        exportData.push(totalRow);

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "POL_Utilized");
        XLSX.writeFile(wb, "POL_Utilized.xlsx");
    };

    return (
        <div id="view-pol-utilized" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
                <div className="flex justify-between items-center mb-4 no-print flex-shrink-0">
                    <h5 className="text-xl font-bold text-ncp-primary">POL Utilized</h5>
                    <div className="flex gap-2">
                        <button className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition shadow-sm" onClick={handleExportExcel}>
                            <i className="fas fa-file-excel me-2"></i> Export Excel
                        </button>
                        <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition shadow-sm" onClick={onAdd}>
                            <i className="fas fa-plus me-2"></i> Add Vehicle
                        </button>
                    </div>
                </div>

                <div className="overflow-auto border border-gray-200 rounded-lg" style={{ maxHeight: '75vh' }}>
                    <table className="w-full text-xs text-left border-collapse relative">
                        <thead className="sticky top-0 z-20 shadow-md">
                            <tr className="bg-gray-100 text-slate-700 uppercase font-bold tracking-wider">
                                <th className="border border-gray-300 p-2 min-w-[50px] text-center sticky top-0 bg-gray-100 z-10">Sr No</th>
                                <th className="border border-gray-300 p-2 min-w-[120px] sticky top-0 bg-gray-100 z-10">Type of Veh</th>
                                <th className="border border-gray-300 p-2 min-w-[150px] sticky top-0 bg-gray-100 z-10">Name of Offr</th>
                                <th className="border border-gray-300 p-2 min-w-[100px] sticky top-0 bg-gray-100 z-10">Veh Reg #</th>
                                <th className="border border-gray-300 p-2 min-w-[80px] text-center sticky top-0 bg-gray-100 z-10">Model</th>
                                <th className="border border-gray-300 p-2 min-w-[80px] text-center sticky top-0 bg-gray-100 z-10">Petrol</th>
                                {monthLabels.map(m => (
                                    <th key={m} className="border border-gray-300 p-2 min-w-[60px] text-center sticky top-0 bg-gray-100 z-10">{m}</th>
                                ))}
                                <th className="border border-gray-300 p-2 min-w-[80px] text-center bg-gray-200 sticky top-0 z-10">Total</th>
                                <th className="border border-gray-300 p-2 min-w-[80px] text-center bg-gray-200 sticky top-0 z-10">Limit</th>
                                <th className="border border-gray-300 p-2 min-w-[80px] text-center bg-gray-200 sticky top-0 z-10">Balance</th>
                                <th className="border border-gray-300 p-2 min-w-[60px] text-center no-print sticky top-0 bg-gray-100 z-10">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {dataWithCalcs.length === 0 ? (
                                <tr><td colSpan={22} className="p-8 text-center text-gray-500 italic">No records found. Click "Add Vehicle" to begin.</td></tr>
                            ) : (
                                dataWithCalcs.map((row, i) => (
                                    <tr key={i} className="hover:bg-yellow-50 transition-colors">
                                        <td className="border border-gray-300 p-2 text-center text-gray-500">{i + 1}</td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none" 
                                                value={row.type_of_veh || ''} onChange={e => handleInputChange(row.originalIndex, 'type_of_veh', e.target.value)} />
                                        </td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none" 
                                                value={row.officer || ''} onChange={e => handleInputChange(row.originalIndex, 'officer', e.target.value)} />
                                        </td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none text-center font-bold" 
                                                value={row.reg_no || ''} onChange={e => handleInputChange(row.originalIndex, 'reg_no', e.target.value)} />
                                        </td>
                                        <td className="border border-gray-300 p-0">
                                            <input className="w-full p-2 bg-transparent focus:bg-white outline-none text-center" 
                                                value={row.model || ''} onChange={e => handleInputChange(row.originalIndex, 'model', e.target.value)} />
                                        </td>
                                        <td className="border border-gray-300 p-0">
                                            <select className="w-full p-2 bg-transparent focus:bg-white outline-none text-center"
                                                value={row.fuel_type || ''} onChange={e => handleInputChange(row.originalIndex, 'fuel_type', e.target.value)}>
                                                <option value="Petrol">Petrol</option>
                                                <option value="Diesel">Diesel</option>
                                            </select>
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
                                        <td className="border border-gray-300 p-2 text-center font-bold bg-gray-50">{row.total}</td>
                                        <td className="border border-gray-300 p-0 bg-gray-50">
                                            <input className="w-full p-2 text-center bg-transparent focus:bg-white outline-none font-bold"
                                                value={row.limit || ''} onChange={e => handleInputChange(row.originalIndex, 'limit', e.target.value)} />
                                        </td>
                                        <td className={`border border-gray-300 p-2 text-center font-bold ${row.balance < 0 ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50'}`}>{row.balance}</td>
                                        <td className="border border-gray-300 p-2 text-center no-print">
                                            <button className="text-red-500 hover:text-red-700 p-1" onClick={() => onDelete(row.originalIndex)}><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        <tfoot className="bg-slate-100 font-bold border-t-2 border-slate-300 sticky bottom-0 z-20 shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
                            <tr>
                                <td colSpan={6} className="border border-gray-300 p-3 text-right uppercase tracking-wider text-slate-600">Total</td>
                                {months.map(m => (
                                    <td key={m} className="border border-gray-300 p-3 text-center text-slate-700">{colTotals[m]}</td>
                                ))}
                                <td className="border border-gray-300 p-3 text-center text-blue-700">{grandTotalSum}</td>
                                <td className="border border-gray-300 p-3 text-center text-slate-700">{grandLimitSum}</td>
                                <td className="border border-gray-300 p-3 text-center text-green-700">{grandBalanceSum}</td>
                                <td className="border border-gray-300 p-3 no-print"></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PolUtilizedView;
