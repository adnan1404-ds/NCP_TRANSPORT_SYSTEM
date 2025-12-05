
import React, { useState, useMemo } from 'react';
import { Database } from '../types';
import * as XLSX from 'xlsx';

interface Props {
    db: Database;
}

interface SummaryRow {
    sr: number;
    coe: string;
    duties: number;
    kms: number;
    diesel: number;
    petrol: number;
}

const ReportingSummaryView: React.FC<Props> = ({ db }) => {
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());
    const [day, setDay] = useState<number>(0); // 0 = All Days

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const coeList = [
        "NCP Central Setup (Estate)", "NCP Central Setup (Fin)", "NCP Central Setup (Proc)",
        "NCP Central Setup (HR)", "NCP Central Setup (Admin)", "NCP Central Setup (Sec)",
        "NCP Central Setup (Tpt)", "NCP Central Setup (IT)", "NCP Central Setup (CAAD)",
        "DG Sectt", "CoE AITeC", "CoE NINVAST", "CoE Physics", "CoE PIAM3D"
    ];

    const { rows, totals } = useMemo(() => {
        const records = (db.daily_reports || []).filter(r => {
            if (!r.date) return false;
            const d = new Date(r.date as string);
            const matchesMonth = d.getMonth() === month && d.getFullYear() === year;
            if (day > 0) {
                return matchesMonth && d.getDate() === day;
            }
            return matchesMonth;
        });

        const calculatedRows: SummaryRow[] = coeList.map((coe, index) => {
            const coeRecords = records.filter(r => r.coe === coe);
            return {
                sr: index + 1,
                coe: coe,
                duties: coeRecords.length,
                kms: coeRecords.reduce((sum, r) => sum + (Number(r.kms) || 0), 0),
                diesel: coeRecords.filter(r => r.fuel_type === 'Diesel').reduce((sum, r) => sum + (Number(r.liters) || 0), 0),
                petrol: coeRecords.filter(r => r.fuel_type === 'Petrol').reduce((sum, r) => sum + (Number(r.liters) || 0), 0)
            };
        });

        const grandTotals = calculatedRows.reduce((acc, r) => ({
            duties: acc.duties + r.duties,
            kms: acc.kms + r.kms,
            diesel: acc.diesel + r.diesel,
            petrol: acc.petrol + r.petrol
        }), { duties: 0, kms: 0, diesel: 0, petrol: 0 });

        return { rows: calculatedRows, totals: grandTotals };
    }, [db.daily_reports, month, year, day]);

    const handleExportExcel = () => {
        const dataForExcel = rows.map(row => ({
            "S #": row.sr,
            "NCP Setups & CoEs": row.coe,
            "No of Duties": row.duties,
            "KMs": row.kms,
            "Diesel (Liters)": parseFloat(row.diesel.toFixed(2)),
            "Petrol (Liters)": parseFloat(row.petrol.toFixed(2))
        }));

        // Add Total Row
        dataForExcel.push({
            "S #": "" as any,
            "NCP Setups & CoEs": "TOTAL",
            "No of Duties": totals.duties,
            "KMs": totals.kms,
            "Diesel (Liters)": parseFloat(totals.diesel.toFixed(2)),
            "Petrol (Liters)": parseFloat(totals.petrol.toFixed(2))
        });

        const ws = XLSX.utils.json_to_sheet(dataForExcel);
        
        // Adjust column widths
        const wscols = [
            { wch: 5 },  // S #
            { wch: 30 }, // Name
            { wch: 12 }, // Duties
            { wch: 10 }, // KMs
            { wch: 15 }, // Diesel
            { wch: 15 }  // Petrol
        ];
        ws['!cols'] = wscols;

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Summary");
        
        const datePart = day > 0 ? `${day}_` : '';
        XLSX.writeFile(wb, `Reporting_Summary_${monthNames[month]}_${datePart}${year}.xlsx`);
    };

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return (
        <div id="view-reporting-summary" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 min-h-[80vh]">
                
                {/* Header / Controls */}
                <div className="flex flex-wrap justify-between items-center mb-8 no-print bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <h5 className="text-xl font-bold text-ncp-primary">Reporting Summary</h5>
                    <div className="flex gap-4 items-center">
                        <div className="flex gap-2 items-center">
                            <label className="font-bold text-gray-600 text-sm">Period:</label>
                            <select 
                                className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-ncp-primary bg-white"
                                value={month}
                                onChange={(e) => { setMonth(parseInt(e.target.value)); setDay(0); }}
                            >
                                {monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}
                            </select>
                            
                            <select 
                                className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-ncp-primary bg-white w-24"
                                value={day}
                                onChange={(e) => setDay(parseInt(e.target.value))}
                            >
                                <option value={0}>All Days</option>
                                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>

                            <input 
                                type="number" 
                                className="border border-gray-300 rounded px-3 py-1.5 w-20 text-sm focus:outline-none focus:border-ncp-primary bg-white"
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value))}
                            />
                        </div>
                        <div className="flex gap-2">
                             <button className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 transition flex items-center shadow-sm" onClick={handleExportExcel}>
                                <i className="fas fa-file-excel mr-2"></i> Export Excel
                            </button>
                            <button className="bg-ncp-primary text-white px-4 py-2 rounded text-sm hover:bg-ncp-dark transition flex items-center shadow-sm" onClick={() => window.print()}>
                                <i className="fas fa-print mr-2"></i> Print
                            </button>
                        </div>
                    </div>
                </div>

                {/* Print Header */}
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-black uppercase underline decoration-2 underline-offset-4">National Center for Physics</h2>
                    <h3 className="text-lg font-bold text-gray-700 mt-2">Vehicle Movement Summary</h3>
                    <p className="text-sm text-gray-500 font-medium uppercase tracking-widest mt-1">
                        {monthNames[month]} {day > 0 ? `${day}, ` : ''}{year}
                    </p>
                </div>

                {/* Summary Table */}
                <div className="overflow-x-auto rounded-lg border border-gray-300 shadow-sm">
                    <table className="w-full text-sm text-center border-collapse">
                        <thead className="bg-gray-100 text-gray-700 uppercase text-xs font-bold">
                            <tr>
                                <th className="p-3 border border-gray-300 w-12" rowSpan={2}>S #</th>
                                <th className="p-3 border border-gray-300 text-left" rowSpan={2}>NCP Setups & CoEs</th>
                                <th className="p-3 border border-gray-300 w-24" rowSpan={2}>No of Duties</th>
                                <th className="p-3 border border-gray-300 w-24" rowSpan={2}>KMs</th>
                                <th className="p-3 border border-gray-300 bg-blue-50" colSpan={2}>Fuel</th>
                            </tr>
                            <tr>
                                <th className="p-2 border border-gray-300 bg-amber-50 w-28">Diesel</th>
                                <th className="p-2 border border-gray-300 bg-green-50 w-28">Petrol</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {rows.map((row) => (
                                <tr key={row.sr} className="hover:bg-gray-50 transition-colors">
                                    <td className="p-2 border border-gray-300 text-gray-500">{row.sr}</td>
                                    <td className="p-2 border border-gray-300 text-left font-medium text-gray-700">{row.coe}</td>
                                    <td className="p-2 border border-gray-300 text-gray-600">{row.duties > 0 ? row.duties : '-'}</td>
                                    <td className="p-2 border border-gray-300 text-gray-600">{row.kms > 0 ? row.kms.toLocaleString() : '-'}</td>
                                    <td className="p-2 border border-gray-300 text-amber-700 bg-amber-50/20">{row.diesel > 0 ? row.diesel.toFixed(2) : '-'}</td>
                                    <td className="p-2 border border-gray-300 text-green-700 bg-green-50/20">{row.petrol > 0 ? row.petrol.toFixed(2) : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-gray-100 font-bold border-t-2 border-gray-400">
                            <tr>
                                <td colSpan={2} className="p-3 border border-gray-300 text-right uppercase text-gray-600">Total</td>
                                <td className="p-3 border border-gray-300 text-gray-800">{totals.duties}</td>
                                <td className="p-3 border border-gray-300 text-blue-700">{totals.kms.toLocaleString()}</td>
                                <td className="p-3 border border-gray-300 text-amber-700 bg-amber-100">{totals.diesel.toFixed(2)}</td>
                                <td className="p-3 border border-gray-300 text-green-700 bg-green-100">{totals.petrol.toFixed(2)}</td>
                            </tr>
                            <tr className="bg-ncp-primary text-white">
                                <td colSpan={2} className="p-3 border border-gray-300 text-right uppercase">Grand Total Fuel</td>
                                <td colSpan={2} className="p-3 border border-gray-300 bg-white border-none"></td>
                                <td colSpan={2} className="p-3 border border-gray-300 text-center text-lg">
                                    {(totals.diesel + totals.petrol).toFixed(2)} <span className="text-xs font-normal opacity-75">Liters</span>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Additional Info / Footer */}
                <div className="mt-12 text-center text-xs text-gray-400 print:mt-12">
                    <p>Generated by NCP Transport Dashboard on {new Date().toLocaleDateString()}</p>
                </div>

            </div>
        </div>
    );
};

export default ReportingSummaryView;
