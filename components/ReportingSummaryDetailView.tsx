
import React, { useState, useMemo } from 'react';
import { Database, GenericRecord } from '../types';
import * as XLSX from 'xlsx';

interface Props {
    db: Database;
}

const ReportingSummaryDetailView: React.FC<Props> = ({ db }) => {
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const detailedRecords = useMemo(() => {
        const records = (db.daily_reports || []).filter(r => {
            if (!r.date) return false;
            const d = new Date(r.date as string);
            return d.getMonth() === month && d.getFullYear() === year;
        });
        return records.sort((a, b) => new Date(a.date as string).getTime() - new Date(b.date as string).getTime());
    }, [db.daily_reports, month, year]);

    // Calculate totals for footer
    const totals = useMemo(() => {
        return detailedRecords.reduce((acc: { kms: number; liters: number }, r) => ({
            kms: acc.kms + (Number(r.kms) || 0),
            liters: acc.liters + (Number(r.liters) || 0)
        }), { kms: 0, liters: 0 });
    }, [detailedRecords]);

    const handleExportExcel = () => {
        const exportData = detailedRecords.map((row, i) => ({
            "Sr": i + 1,
            "Date": row.date,
            "Vehic Reg No": row.vehicle_reg,
            "Officer/Staff": row.officer,
            "Destination": row.destination,
            "Time Out": row.time_out,
            "Meter Out": row.meter_out,
            "Time IN": row.time_in,
            "Meter IN": row.meter_in,
            "KMs": row.kms,
            "Ave": row.average,
            "Ltrs": row.liters,
            "Driver Name": row.driver,
            "CoEs": row.coe,
            "Duty Detail": row.duty_detail,
            "Remarks": row.remarks
        }));

        // Footer Row
        exportData.push({
            "Sr": "", 
            "Date": "", 
            "Vehic Reg No": "", 
            "Officer/Staff": "", 
            "Destination": "", 
            "Time Out": "", 
            "Meter Out": "", 
            "Time IN": "", 
            "Meter IN": "TOTAL",
            "KMs": totals.kms, 
            "Ave": "", 
            "Ltrs": totals.liters, 
            "Driver Name": "", 
            "CoEs": "", 
            "Duty Detail": "", 
            "Remarks": ""
        } as any);

        const ws = XLSX.utils.json_to_sheet(exportData);
        
        // Widths
        ws['!cols'] = [
            { wch: 5 }, { wch: 12 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, 
            { wch: 8 }, { wch: 10 }, { wch: 8 }, { wch: 10 }, 
            { wch: 8 }, { wch: 6 }, { wch: 8 }, 
            { wch: 15 }, { wch: 15 }, { wch: 20 }, { wch: 20 }
        ];

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Detailed_Movement");
        XLSX.writeFile(wb, `Detailed_Report_${monthNames[month]}_${year}.xlsx`);
    };

    return (
        <div id="view-reporting-summary-detail" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col h-[calc(100vh-140px)]">
                
                {/* Header / Controls */}
                <div className="flex flex-wrap justify-between items-center mb-6 no-print shrink-0">
                    <h5 className="text-xl font-bold text-ncp-primary">Detailed Movement Report</h5>
                    <div className="flex gap-2 items-center bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                        <select 
                            className="bg-transparent border-none text-sm font-medium text-slate-700 focus:outline-none cursor-pointer"
                            value={month}
                            onChange={(e) => setMonth(parseInt(e.target.value))}
                        >
                            {monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}
                        </select>
                        <span className="text-slate-300">|</span>
                        <input 
                            type="number" 
                            className="bg-transparent border-none w-16 text-sm font-medium text-slate-700 focus:outline-none"
                            value={year}
                            onChange={(e) => setYear(parseInt(e.target.value))}
                        />
                        <button className="bg-white border border-slate-200 text-green-600 px-3 py-1 rounded shadow-sm text-xs hover:bg-green-50 transition ml-2" onClick={handleExportExcel} title="Export Excel">
                            <i className="fas fa-file-excel"></i>
                        </button>
                        <button className="bg-white border border-slate-200 text-slate-600 px-3 py-1 rounded shadow-sm text-xs hover:bg-slate-50 transition ml-1" onClick={() => window.print()} title="Print">
                            <i className="fas fa-print"></i>
                        </button>
                    </div>
                </div>

                {/* Print Header */}
                <div className="text-center mb-6 hidden print:block">
                    <h3 className="text-lg font-bold underline uppercase">Movement of Vehicles</h3>
                    <p className="text-sm text-slate-500">{monthNames[month]} {year}</p>
                </div>

                {/* Detailed Table */}
                <div className="flex-1 overflow-auto border border-slate-200 rounded-lg shadow-sm">
                    <table className="w-full text-xs text-center border-collapse whitespace-nowrap">
                        <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="p-3 border-b border-r border-slate-200 w-10">Sr</th>
                                <th className="p-3 border-b border-r border-slate-200">Date</th>
                                <th className="p-3 border-b border-r border-slate-200">Vehic Reg No</th>
                                <th className="p-3 border-b border-r border-slate-200">Officer/Staff</th>
                                <th className="p-3 border-b border-r border-slate-200">Destination</th>
                                <th className="p-3 border-b border-r border-slate-200">Time Out</th>
                                <th className="p-3 border-b border-r border-slate-200">Meter Out</th>
                                <th className="p-3 border-b border-r border-slate-200">Time IN</th>
                                <th className="p-3 border-b border-r border-slate-200">Meter IN</th>
                                <th className="p-3 border-b border-r border-slate-200">KMs</th>
                                <th className="p-3 border-b border-r border-slate-200">Ave</th>
                                <th className="p-3 border-b border-r border-slate-200">Ltrs</th>
                                <th className="p-3 border-b border-r border-slate-200">Driver Name</th>
                                <th className="p-3 border-b border-r border-slate-200">CoEs</th>
                                <th className="p-3 border-b border-r border-slate-200">Duty Detail</th>
                                <th className="p-3 border-b border-slate-200">Remarks</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {detailedRecords.length === 0 ? (
                                <tr><td colSpan={16} className="p-8 text-center text-slate-400 italic">No records found for this period.</td></tr>
                            ) : (
                                detailedRecords.map((row, i) => (
                                    <tr key={i} className={`hover:bg-blue-50/50 transition-colors ${row.type === 'Private' ? 'bg-amber-50/20' : ''}`}>
                                        <td className="p-2 border-r border-slate-100 text-slate-400">{i + 1}</td>
                                        <td className="p-2 border-r border-slate-100 font-medium text-slate-700">{row.date}</td>
                                        <td className="p-2 border-r border-slate-100 font-bold text-slate-600">{row.vehicle_reg}</td>
                                        <td className="p-2 border-r border-slate-100 text-left text-slate-600 max-w-[150px] overflow-hidden text-ellipsis">{row.officer}</td>
                                        <td className="p-2 border-r border-slate-100 text-left text-slate-600 max-w-[150px] overflow-hidden text-ellipsis">{row.destination}</td>
                                        <td className="p-2 border-r border-slate-100 text-slate-500">{row.time_out}</td>
                                        <td className="p-2 border-r border-slate-100 text-slate-500 font-mono">{row.meter_out}</td>
                                        <td className="p-2 border-r border-slate-100 text-slate-500">{row.time_in}</td>
                                        <td className="p-2 border-r border-slate-100 text-slate-500 font-mono">{row.meter_in}</td>
                                        <td className="p-2 border-r border-slate-100 font-bold text-blue-600">{row.kms}</td>
                                        <td className="p-2 border-r border-slate-100 text-slate-500">{row.average}</td>
                                        <td className="p-2 border-r border-slate-100 font-bold text-amber-600">{row.liters}</td>
                                        <td className="p-2 border-r border-slate-100 text-slate-600">{row.driver}</td>
                                        <td className="p-2 border-r border-slate-100 text-left text-slate-500 max-w-[100px] overflow-hidden text-ellipsis">{row.coe}</td>
                                        <td className="p-2 border-r border-slate-100 text-left text-slate-500 max-w-[150px] overflow-hidden text-ellipsis">{row.duty_detail}</td>
                                        <td className="p-2 text-left text-slate-400 max-w-[100px] overflow-hidden text-ellipsis">{row.remarks}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        <tfoot className="bg-slate-100 sticky bottom-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                            <tr className="font-bold text-slate-700">
                                <td colSpan={9} className="p-3 text-right uppercase tracking-wider">Total</td>
                                <td className="p-3 text-blue-700 bg-blue-50">{totals.kms.toLocaleString()}</td>
                                <td className="p-3 bg-slate-100"></td>
                                <td className="p-3 text-amber-700 bg-amber-50">{Number(totals.liters).toFixed(2)}</td>
                                <td colSpan={4} className="bg-slate-100"></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReportingSummaryDetailView;
