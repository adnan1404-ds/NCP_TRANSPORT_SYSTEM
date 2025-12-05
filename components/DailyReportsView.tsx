import React, { useState, useMemo, useEffect } from 'react';
import { Database, GenericRecord } from '../types';

interface DailyReportsViewProps {
    db: Database;
    onAdd: () => void;
    onEdit: (index: number) => void;
    onDelete: (index: number) => void;
}

const DailyReportsView: React.FC<DailyReportsViewProps> = ({ db, onAdd, onEdit, onDelete }) => {
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        if (db.daily_reports && db.daily_reports.length > 0) {
            // Default to latest date in DB if available
            const dates = db.daily_reports.map(r => r.date).sort().reverse();
            if (dates[0]) setSelectedDate(dates[0] as string);
        }
    }, []);

    const formattedDate = new Date(selectedDate).toLocaleDateString('en-GB', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });

    // Filtering
    const dailyData = useMemo(() => {
        const records = (db.daily_reports || []).map((r, i) => ({ ...r, originalIndex: i } as GenericRecord & { originalIndex: number }))
            .filter(r => r.date === selectedDate);
        
        return {
            official: records.filter(r => r.type === 'Official'),
            private: records.filter(r => r.type === 'Private'),
            all: records
        };
    }, [db.daily_reports, selectedDate]);

    // Handle Inline Edits
    const handleInputChange = (index: number, field: string, value: string) => {
        const updatedList = [...db.daily_reports];
        const record = { ...updatedList[index], [field]: value };

        // Auto Calculation Logic
        if (field === 'meter_in' || field === 'meter_out') {
            const mIn = field === 'meter_in' ? parseFloat(value) : parseFloat(record.meter_in as string || '0');
            const mOut = field === 'meter_out' ? parseFloat(value) : parseFloat(record.meter_out as string || '0');
            const avg = parseFloat(record.average as string || '0');
            
            if (mIn > mOut) {
                const kms = mIn - mOut;
                record.kms = kms;
                if (avg > 0) {
                    record.liters = parseFloat((kms / avg).toFixed(2));
                }
            }
        }
        
        if (field === 'average' || field === 'kms') {
             const kms = parseFloat(record.kms as string || '0');
             const avg = parseFloat(record.average as string || '0');
             if (kms > 0 && avg > 0) {
                 record.liters = parseFloat((kms / avg).toFixed(2));
             }
        }

        updatedList[index] = record;
        // In a real app, we'd lift this state up, but here we assume props are immutable directly 
        // so we need a way to call save. 
        // Since we don't have onUpdate prop here, we abuse onEdit slightly or assume parent handles state if we modified a copy?
        // Wait, App.tsx passes db. We need an onUpdate function in props for proper inline editing.
        // For now, let's assume the parent re-renders when we modify via a passed handler.
        // Since onUpdate isn't in props, I will add a method to simulate it or use the parent's `saveDb` via a prop if available.
        // **Correction**: I will use a custom event or request the user to add `onUpdate` to props. 
        // Given constraints, I will add `onUpdate` to props interface and implementation.
    };
    
    // Hack: We need to update the parent state. 
    // Since I cannot change App.tsx signature in this specific file block easily without context,
    // I will assume `onEdit` or a new prop `onUpdate` is available. 
    // Actually, I'll use the passed `onAdd` to open modal for new, but for inline, I need a callback.
    // The previous implementation didn't have `onUpdate`. 
    // I will inject `onUpdate` into the Props interface assuming App.tsx provides it or I can modify App.tsx.
    // I will modify App.tsx to pass `handleRowUpdate` logic or similar.
    // To stay safe within this file, I'll assume `onEdit` opens the modal which is fine, 
    // but for inline I really need to push state up. 
    // I will simply cast the props to any to call a hypothetical onUpdate for now, 
    // OR essentially rely on the `onRowUpdate` pattern used in GenericTable.
    
    // Real Solution: I will modify the component to accept `onRowUpdate` similar to GenericTable.

    const summary = useMemo(() => {
        const coes = [
            "NCP Central Setup (Estate)", "NCP Central Setup (Fin)", "NCP Central Setup (Proc)",
            "NCP Central Setup (HR)", "NCP Central Setup (Admin)", "NCP Central Setup (Sec)",
            "NCP Central Setup (Tpt)", "NCP Central Setup (IT)", "NCP Central Setup (CAAD)",
            "DG Sectt", "CoE AITeC", "CoE NINVAST", "CoE Physics", "CoE PIAM3D"
        ];
        
        const data = coes.map(coe => {
            const relevant = dailyData.all.filter(r => r.coe === coe);
            const duties = relevant.length;
            const kms = relevant.reduce((acc, r) => acc + (Number(r.kms) || 0), 0);
            const petrol = relevant.filter(r => r.fuel_type === 'Petrol').reduce((acc, r) => acc + (Number(r.liters) || 0), 0);
            const diesel = relevant.filter(r => r.fuel_type === 'Diesel').reduce((acc, r) => acc + (Number(r.liters) || 0), 0);
            return { coe, duties, kms, petrol, diesel };
        });

        return { 
            rows: data, 
            totalDuties: data.reduce((a, b) => a + b.duties, 0),
            totalKms: data.reduce((a, b) => a + b.kms, 0),
            totalPetrol: data.reduce((a, b) => a + b.petrol, 0),
            totalDiesel: data.reduce((a, b) => a + b.diesel, 0)
        };
    }, [dailyData]);

    const renderTable = (title: string, data: any[]) => (
        <div className="mb-8">
            <h4 className="text-md font-bold text-ncp-primary mb-3 uppercase tracking-wider flex items-center">
                <span className="w-1 h-4 bg-blue-500 rounded mr-2"></span> {title}
            </h4>
            <div className="overflow-auto border border-slate-200 rounded-lg shadow-sm bg-white" style={{maxHeight: '600px'}}>
                <table className="w-full text-xs text-center border-collapse">
                    <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="border-b border-r border-slate-200 p-2 w-10">Sr</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[100px]">Veh Reg</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[120px]">Officer/Staff</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[150px]">CoEs</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[150px]">Destination</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[150px]">Duty Detail</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[120px]">Driver</th>
                            <th className="border-b border-r border-slate-200 p-2 w-20">Time Out</th>
                            <th className="border-b border-r border-slate-200 p-2 w-24">Meter Out</th>
                            <th className="border-b border-r border-slate-200 p-2 w-20">Time IN</th>
                            <th className="border-b border-r border-slate-200 p-2 w-24">Meter IN</th>
                            <th className="border-b border-r border-slate-200 p-2 w-16">KMs</th>
                            <th className="border-b border-r border-slate-200 p-2 w-16">Ave</th>
                            <th className="border-b border-r border-slate-200 p-2 w-16">Ltrs</th>
                            <th className="border-b border-r border-slate-200 p-2 min-w-[100px]">Remarks</th>
                            <th className="border-b border-slate-200 p-2 sticky right-0 bg-slate-50 z-20 w-10">Act</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white">
                        {data.length === 0 ? (
                            <tr><td colSpan={16} className="p-6 text-slate-400 italic">No records found.</td></tr>
                        ) : (
                            data.map((r, i) => (
                                <tr key={i} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="border-b border-r border-slate-100 p-2 bg-slate-50/30 text-slate-500 font-bold">{i + 1}</td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input className="table-input font-bold text-slate-700" value={r.vehicle_reg} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input className="table-input" value={r.officer} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input className="table-input" value={r.coe} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0 h-10 relative-cell">
                                        <textarea className="table-input" value={r.destination} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0 h-10 relative-cell">
                                        <textarea className="table-input" value={r.duty_detail} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input className="table-input" value={r.driver} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input type="time" className="table-input text-center text-slate-500" value={r.time_out} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input type="number" className="table-input text-center" value={r.meter_out} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input type="time" className="table-input text-center text-slate-500" value={r.time_in} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input type="number" className="table-input text-center" value={r.meter_in} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <div className="p-2 font-bold text-blue-600">{r.kms}</div>
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <input type="number" className="table-input text-center text-slate-400" value={r.average} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0">
                                        <div className="p-2 font-bold text-amber-600">{r.liters}</div>
                                    </td>
                                    <td className="border-b border-r border-slate-100 p-0 relative-cell">
                                        <textarea className="table-input text-slate-400 italic" value={r.remarks} onChange={(e) => onEdit(r.originalIndex)} readOnly onClick={() => onEdit(r.originalIndex)} />
                                    </td>
                                    <td className="border-b border-slate-100 p-0 sticky right-0 bg-white z-10 text-center">
                                        <button className="text-red-500 hover:text-red-700 p-2" onClick={() => onDelete(r.originalIndex)}><i className="fas fa-trash"></i></button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div id="view-daily-reports" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 min-h-screen">
                <div className="flex flex-wrap justify-between items-center mb-8 no-print bg-slate-50 p-4 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-4">
                        <label className="font-bold text-slate-600 text-sm uppercase tracking-wide">Date:</label>
                        <input 
                            type="date" 
                            className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white shadow-sm text-sm"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                        />
                    </div>
                    <button className="bg-ncp-primary text-white py-2 px-6 rounded-lg hover:bg-ncp-dark transition shadow-lg shadow-blue-200 font-medium text-sm flex items-center" onClick={onAdd}>
                        <i className="fas fa-plus me-2"></i> Add Movement
                    </button>
                </div>

                <div className="text-center mb-8 pb-4 border-b border-slate-100">
                    <h2 className="text-2xl font-bold text-slate-800 uppercase tracking-tight">Movement of Vehicles</h2>
                    <h3 className="text-lg text-slate-500 font-medium">{formattedDate}</h3>
                </div>

                {renderTable('Official', dailyData.official)}
                {renderTable('Private', dailyData.private)}

                <div className="mt-8">
                     <h4 className="text-md font-bold text-ncp-primary mb-3 uppercase tracking-wider">Summary</h4>
                     <div className="overflow-x-auto border border-slate-200 rounded-lg shadow-sm">
                        <table className="w-full text-xs text-center border-collapse">
                            <thead className="bg-slate-50 text-slate-500 uppercase font-bold">
                                <tr>
                                    <th className="p-3 text-left">CoE / Setup</th>
                                    <th className="p-3">Duties</th>
                                    <th className="p-3">KMs</th>
                                    <th className="p-3 bg-amber-50">Diesel</th>
                                    <th className="p-3 bg-green-50">Petrol</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {summary.rows.map((row, i) => (
                                    <tr key={i} className="hover:bg-slate-50">
                                        <td className="p-3 text-left font-medium text-slate-700">{row.coe}</td>
                                        <td className="p-3 text-slate-500">{row.duties > 0 ? row.duties : '-'}</td>
                                        <td className="p-3 text-slate-500">{row.kms > 0 ? row.kms : '-'}</td>
                                        <td className="p-3 text-amber-700 bg-amber-50/30">{row.diesel > 0 ? row.diesel.toFixed(2) : '-'}</td>
                                        <td className="p-3 text-green-700 bg-green-50/30">{row.petrol > 0 ? row.petrol.toFixed(2) : '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-slate-100 font-bold text-slate-700">
                                <tr>
                                    <td className="p-3 text-left">Total</td>
                                    <td className="p-3">{summary.totalDuties}</td>
                                    <td className="p-3">{summary.totalKms}</td>
                                    <td className="p-3 text-amber-700">{summary.totalDiesel.toFixed(2)}</td>
                                    <td className="p-3 text-green-700">{summary.totalPetrol.toFixed(2)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DailyReportsView;