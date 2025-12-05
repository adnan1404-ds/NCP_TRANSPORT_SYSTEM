
import React, { useState } from 'react';
import { Database, GenericRecord } from '../types';

interface SpdReportingViewProps {
    db: Database;
    onAdd: () => void;
    onEdit: (index: number) => void;
    onDelete: (index: number) => void;
}

const SpdReportingView: React.FC<SpdReportingViewProps> = ({ db, onAdd, onEdit, onDelete }) => {
    const [reportingMonth, setReportingMonth] = useState(7);
    const [reportingYear, setReportingYear] = useState(2025);

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    let letterMonthIndex = reportingMonth + 1;
    let letterYear = reportingYear;
    if (letterMonthIndex > 11) {
        letterMonthIndex = 0;
        letterYear++;
    }

    const filteredData = (db.spd_reporting || []).map((r, i) => ({...r, originalIndex: i} as GenericRecord & { originalIndex: number }))
        .filter(r => {
            if (!r.date) return false;
            const d = new Date(r.date as string);
            return d.getMonth() === reportingMonth && d.getFullYear() === reportingYear;
        });

    return (
        <div id="view-spd-reporting" className="content-section">
            <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-100 min-h-[80vh]">
                
                <div className="flex flex-wrap justify-between items-center mb-10 no-print bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-4">
                        <label className="font-bold text-slate-700 text-sm uppercase tracking-wide">Reporting Month:</label>
                        <div className="flex gap-2">
                            <select 
                                value={reportingMonth} 
                                onChange={(e) => setReportingMonth(parseInt(e.target.value))}
                                className="border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-sm"
                            >
                                {fullMonths.map((m, i) => <option key={i} value={i}>{m}</option>)}
                            </select>
                            <select 
                                value={reportingYear} 
                                onChange={(e) => setReportingYear(parseInt(e.target.value))}
                                className="border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 text-sm"
                            >
                                {[2024, 2025, 2026, 2027].map(y => (
                                    <option key={y} value={y}>{y}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div className="flex gap-3">
                         <button className="bg-ncp-primary text-white py-2 px-5 rounded-lg hover:bg-ncp-dark transition shadow-md shadow-blue-100 font-medium text-sm flex items-center" onClick={onAdd}>
                            <i className="fas fa-plus me-2"></i> Add Record
                        </button>
                        <button className="bg-white border border-slate-200 text-slate-600 font-bold py-2 px-5 rounded-lg hover:bg-slate-50 transition shadow-sm text-sm" onClick={() => window.print()}>
                            <i className="fas fa-print me-2 text-slate-400"></i> Print
                        </button>
                    </div>
                </div>

                {/* Document Header */}
                <div className="mb-12 font-serif text-black leading-relaxed max-w-4xl mx-auto">
                    <div className="flex justify-between items-start mb-8 text-sm">
                         <div className="text-left font-bold underline decoration-2 underline-offset-4">
                             Annex "A"
                         </div>
                         <div className="text-right font-bold">
                             To NCP letter no. NCP/Admin-Tpt/SPD/COP<br/>
                             dated _____ {months[letterMonthIndex]} {letterYear}
                         </div>
                    </div>
                    <div className="text-center">
                        <h2 className="text-2xl font-bold uppercase underline decoration-2 underline-offset-4 mb-2 tracking-wide">Repair & Maintenance of Vehicles - NCP</h2>
                        <h3 className="text-lg font-medium text-slate-600 italic">(for the month of {fullMonths[reportingMonth]} {reportingYear})</h3>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-sm border border-slate-300 shadow-sm max-w-6xl mx-auto">
                    <table className="w-full border-collapse border-0 text-xs">
                        <thead>
                            <tr className="bg-slate-100 text-slate-700 uppercase tracking-wider font-bold">
                                <th className="border border-slate-300 p-3 w-12 text-center">Ser</th>
                                <th className="border border-slate-300 p-3 w-28 text-center">WO #</th>
                                <th className="border border-slate-300 p-3 text-center">Make & Type</th>
                                <th className="border border-slate-300 p-3 w-32 text-center">Regn Number</th>
                                <th className="border border-slate-300 p-3 w-24 text-center">Usage</th>
                                <th className="border border-slate-300 p-3 text-center">Driver Name & NCP #</th>
                                <th className="border border-slate-300 p-3 w-1/5 text-center">Fault Description</th>
                                <th className="border border-slate-300 p-3 w-1/5 text-center">Work Done</th>
                                <th className="border border-slate-300 p-3 w-28 text-center">Bill Number</th>
                                <th className="border border-slate-300 p-3 w-20 no-print text-center bg-white border-none">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {filteredData.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="p-12 text-center text-slate-400 italic border border-slate-300">
                                        No records found for {fullMonths[reportingMonth]} {reportingYear}.<br/>
                                        <span className="no-print mt-2 inline-block text-sm text-blue-500 cursor-pointer hover:underline" onClick={onAdd}>Add a new record to get started.</span>
                                    </td>
                                </tr>
                            ) : (
                                filteredData.map((row, index) => (
                                    <tr key={index} className="hover:bg-slate-50 transition-colors">
                                        <td className="border border-slate-300 p-3 text-center text-slate-500">{index + 1}</td>
                                        <td className="border border-slate-300 p-3 text-center font-mono text-slate-600">{row.wo_number}</td>
                                        <td className="border border-slate-300 p-3 text-center">{row.make_type}</td>
                                        <td className="border border-slate-300 p-3 text-center font-bold text-slate-700 bg-slate-50">{row.reg_no}</td>
                                        <td className="border border-slate-300 p-3 text-center">
                                            <span className="px-2 py-1 rounded bg-slate-100 text-slate-600 text-[10px] uppercase font-bold">{row.usage_type}</span>
                                        </td>
                                        <td className="border border-slate-300 p-3 text-center">{row.driver}</td>
                                        <td className="border border-slate-300 p-3 text-left whitespace-pre-wrap leading-tight text-slate-600">{row.fault}</td>
                                        <td className="border border-slate-300 p-3 text-left whitespace-pre-wrap leading-tight text-slate-600">{row.work_done}</td>
                                        <td className="border border-slate-300 p-3 text-center font-mono text-slate-600">{row.bill_no}</td>
                                        <td className="border-none p-3 text-center no-print">
                                             <div className="flex justify-center gap-2">
                                                 <button className="text-blue-500 hover:text-blue-700 bg-blue-50 p-1.5 rounded transition" onClick={() => onEdit(row.originalIndex)}><i className="fas fa-pen text-[10px]"></i></button>
                                                 <button className="text-red-500 hover:text-red-700 bg-red-50 p-1.5 rounded transition" onClick={() => onDelete(row.originalIndex)}><i className="fas fa-trash text-[10px]"></i></button>
                                             </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                <div className="mt-24 flex justify-between px-16 font-bold text-sm text-slate-800 max-w-5xl mx-auto">
                     <div className="flex flex-col items-center group cursor-pointer">
                        <div className="border-t-2 border-slate-800 pt-3 w-56 text-center uppercase tracking-wide group-hover:border-blue-600 group-hover:text-blue-600 transition-colors">Transport Supervisor</div>
                     </div>
                     <div className="flex flex-col items-center group cursor-pointer">
                        <div className="border-t-2 border-slate-800 pt-3 w-56 text-center uppercase tracking-wide group-hover:border-blue-600 group-hover:text-blue-600 transition-colors">Transport Manager</div>
                     </div>
                     <div className="flex flex-col items-center group cursor-pointer">
                        <div className="border-t-2 border-slate-800 pt-3 w-56 text-center uppercase tracking-wide group-hover:border-blue-600 group-hover:text-blue-600 transition-colors">GM (Admin)</div>
                     </div>
                </div>

            </div>
        </div>
    );
};

export default SpdReportingView;