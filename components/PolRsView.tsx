import React from 'react';
import { Database, GenericRecord } from '../types';
import * as XLSX from 'xlsx';

interface PolRsViewProps {
    db: Database;
    onAdd: () => void;
    onUpdate: (updatedDb: Database) => void;
    onDelete: (index: number) => void;
}

const PolRsView: React.FC<PolRsViewProps> = ({ db, onAdd, onUpdate, onDelete }) => {
    // Months for Calendar Year
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    // Exact requested labels
    const monthLabels = ['Jan-25', 'Feb-25', 'Mar-25', 'Apr-25', 'May-25', 'Jun-25', 'Jul-25', 'Aug-25', 'Sep-25', 'Oct-25', 'Nov-25', 'Dec-25'];

    const handleInputChange = (index: number, field: string, value: string) => {
        const newData = [...db.pol_rs];
        newData[index] = { ...newData[index], [field]: parseFloat(value) || 0 };
        onUpdate({ ...db, pol_rs: newData });
    };

    // Data with totals
    const dataWithTotals = db.pol_rs.map((row, index) => {
        let rowTotal = 0;
        months.forEach(m => {
            rowTotal += Number(row[m] || 0);
        });
        return { ...row, rowTotal, originalIndex: index } as GenericRecord & { rowTotal: number; originalIndex: number };
    });

    // Calculate Column Totals
    const colTotals: Record<string, number> = {};
    months.forEach(m => colTotals[m] = 0);
    let grandTotal = 0;

    dataWithTotals.forEach(row => {
        months.forEach(m => {
            colTotals[m] += Number(row[m] || 0);
        });
        grandTotal += row.rowTotal;
    });

    const handleExportExcel = () => {
        // Prepare Data for Excel
        const exportData = dataWithTotals.map((row, i) => {
            const rowData: any = {
                "Sr No": i + 1,
                "Type of Veh": row.type_of_veh,
                "Held Vehs": row.held_vehs,
                "Vehicle Registration/Code": row.reg_no,
                "Vehicle Year": row.model,
            };
            monthLabels.forEach((label, index) => {
                const key = months[index];
                rowData[label] = row[key] || 0;
            });
            rowData["Total"] = row.rowTotal;
            return rowData;
        });

        // Add Footer (Totals)
        const totalRow: any = {
            "Sr No": "", 
            "Type of Veh": "", 
            "Held Vehs": "", 
            "Vehicle Registration/Code": "TOTAL", 
            "Vehicle Year": ""
        };
        monthLabels.forEach((label, index) => {
            const key = months[index];
            totalRow[label] = colTotals[key];
        });
        totalRow["Total"] = grandTotal;
        exportData.push(totalRow);

        // Create Sheet
        const ws = XLSX.utils.json_to_sheet(exportData);
        
        // Adjust widths
        const wscols = [
            { wch: 6 },  // Sr
            { wch: 15 }, // Type
            { wch: 25 }, // Held
            { wch: 20 }, // Reg
            { wch: 10 }, // Year
            ...monthLabels.map(() => ({ wch: 10 })), // Months
            { wch: 12 }  // Total
        ];
        ws['!cols'] = wscols;

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "POL_Expenditure_Rs");
        XLSX.writeFile(wb, "POL_Expenditure_Rs.xlsx");
    };

    return (
        <div id="view-pol-rs" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 h-full flex flex-col h-[calc(100vh-140px)]">
                <div className="flex justify-between items-center mb-4 no-print flex-shrink-0">
                     <h5 className="text-ncp-primary font-bold">POL Expenditure (Rs)</h5>
                     <div className="flex gap-2">
                        <button className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition" onClick={handleExportExcel}>
                            <i className="fas fa-file-excel me-2"></i> Export Excel
                        </button>
                        <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition" onClick={onAdd}>
                            <i className="fas fa-plus me-2"></i> Add Record
                        </button>
                     </div>
                </div>
                
                <div className="overflow-auto border border-gray-200 rounded-lg flex-1 shadow-inner bg-slate-50/50">
                    <table className="w-full text-xs text-left border-collapse relative">
                        <thead className="sticky top-0 z-20 shadow-md">
                            <tr>
                                <th colSpan={18} className="border border-slate-300 p-3 text-center text-lg font-bold bg-white text-ncp-primary">POL Expenditure (Rs)</th>
                            </tr>
                            <tr className="bg-gray-100 text-ncp-primary">
                                <th className="border border-slate-300 p-2 min-w-[50px] text-center sticky top-[53px] bg-gray-100 z-30">Sr No</th>
                                <th className="border border-slate-300 p-2 min-w-[150px] sticky top-[53px] bg-gray-100 z-30">Type of Veh</th>
                                <th className="border border-slate-300 p-2 min-w-[200px] sticky top-[53px] bg-gray-100 z-30">Held Vehs</th>
                                <th className="border border-slate-300 p-2 min-w-[120px] text-center sticky top-[53px] bg-gray-100 z-30">Vehicle Registration/Code</th>
                                <th className="border border-slate-300 p-2 min-w-[80px] text-center sticky top-[53px] bg-gray-100 z-30">Vehicle Year</th>
                                {monthLabels.map(m => (
                                    <th key={m} className="border border-slate-300 p-2 min-w-[80px] text-center sticky top-[53px] bg-gray-100">{m}</th>
                                ))}
                                <th className="border border-slate-300 p-2 min-w-[100px] text-center font-bold bg-gray-200 sticky top-[53px] right-0 z-30 shadow-l">Total</th>
                                <th className="border border-slate-300 p-2 min-w-[60px] text-center no-print sticky top-[53px] bg-gray-100 z-30">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {dataWithTotals.length === 0 ? (
                                <tr><td colSpan={18} className="p-8 text-center text-gray-500">No records found. Click "Add Record" to start.</td></tr>
                            ) : (
                                dataWithTotals.map((row, i) => (
                                    <tr key={i} className="hover:bg-blue-50/20 transition">
                                        <td className="border border-slate-300 p-2 text-center bg-slate-50 font-bold">{i + 1}</td>
                                        <td className="border border-slate-300 p-0">
                                            <input className="table-input" value={row.type_of_veh || ''} onChange={(e) => handleInputChange(row.originalIndex, 'type_of_veh', e.target.value)} />
                                        </td>
                                        <td className="border border-slate-300 p-0">
                                            <input className="table-input" value={row.held_vehs || ''} onChange={(e) => handleInputChange(row.originalIndex, 'held_vehs', e.target.value)} />
                                        </td>
                                        <td className="border border-slate-300 p-0">
                                            <input className="table-input text-center font-bold" value={row.reg_no || ''} onChange={(e) => handleInputChange(row.originalIndex, 'reg_no', e.target.value)} />
                                        </td>
                                        <td className="border border-slate-300 p-0">
                                            <input className="table-input text-center" value={row.model || ''} onChange={(e) => handleInputChange(row.originalIndex, 'model', e.target.value)} />
                                        </td>
                                        {months.map(m => (
                                            <td key={m} className="border border-slate-300 p-0">
                                                <input 
                                                    type="number"
                                                    className="table-input text-right"
                                                    value={row[m] || ''}
                                                    onChange={(e) => handleInputChange(row.originalIndex, m, e.target.value)}
                                                />
                                            </td>
                                        ))}
                                        <td className="border border-slate-300 p-2 text-right font-bold bg-gray-50 sticky right-0 z-10 shadow-l">{row.rowTotal.toLocaleString()}</td>
                                        <td className="border border-slate-300 p-0 text-center no-print">
                                            <button className="text-red-500 hover:text-red-700 w-full h-full flex items-center justify-center" onClick={() => onDelete(row.originalIndex)}><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        <tfoot className="sticky bottom-0 z-20 shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
                            <tr className="bg-white font-bold">
                                <td colSpan={5} className="border border-slate-300 p-3 text-center">Total Expenditure (Rs)</td>
                                {months.map(m => (
                                    <td key={m} className="border border-slate-300 p-3 text-right bg-green-50">
                                        {colTotals[m] > 0 ? colTotals[m].toLocaleString() : '-'}
                                    </td>
                                ))}
                                <td className="border border-slate-300 p-3 text-right bg-ncp-gold text-ncp-primary sticky right-0">{grandTotal.toLocaleString()}</td>
                                <td className="border border-slate-300 p-3 no-print bg-white"></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PolRsView;