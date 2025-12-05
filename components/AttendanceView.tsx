import React, { useState } from 'react';
import { Database, GenericRecord } from '../types';

interface AttendanceViewProps {
    db: Database;
    onUpdate: (updatedDb: Database) => void;
}

const AttendanceView: React.FC<AttendanceViewProps> = ({ db, onUpdate }) => {
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const handleUpdate = (driverName: string, dateStr: string, type: 'status' | 'ot', value: string) => {
        const existingIndex = db.attendance.findIndex(r => r.date === dateStr && r.driver === driverName);
        let updatedAttendance = [...db.attendance];
        let record = existingIndex !== -1 ? { ...updatedAttendance[existingIndex] } : { date: dateStr, driver: driverName, status: '', ot_hours: 0 };

        if (type === 'status') record.status = value;
        else if (type === 'ot') record.ot_hours = parseFloat(value) || 0;

        if (existingIndex !== -1) updatedAttendance[existingIndex] = record;
        else updatedAttendance.push(record);

        onUpdate({ ...db, attendance: updatedAttendance });
    };

    return (
        <div id="view-attendance" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm mb-6 border border-gray-100">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex gap-2 items-center">
                        <label className="font-bold text-ncp-primary mr-2"><i className="fas fa-calendar-alt"></i> Select Period:</label>
                        <select
                            value={month}
                            onChange={(e) => setMonth(parseInt(e.target.value))}
                            className="form-select border-2 border-gray-300 rounded px-3 py-2 text-ncp-primary font-bold w-40 focus:outline-none focus:border-ncp-gold bg-white"
                        >
                            {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m, i) => (
                                <option key={i} value={i}>{m}</option>
                            ))}
                        </select>
                        <input
                            type="number"
                            value={year}
                            onChange={(e) => setYear(parseInt(e.target.value))}
                            className="form-input border-2 border-gray-300 rounded px-3 py-2 text-ncp-primary font-bold w-24 focus:outline-none focus:border-ncp-gold bg-white"
                        />
                    </div>
                    <div className="flex gap-2 flex-wrap text-xs">
                        <span className="px-2 py-1 rounded bg-green-100 text-green-800 border border-green-200" title="Present">P = Present</span>
                        <span className="px-2 py-1 rounded bg-red-100 text-red-800 border border-red-200" title="Absent">A = Absent</span>
                        <span className="px-2 py-1 rounded bg-purple-100 text-purple-800 border border-purple-200" title="Medical Leave">M = Medical</span>
                        <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-800 border border-yellow-200" title="Casual Leave">C = Casual</span>
                        <span className="px-2 py-1 rounded bg-pink-100 text-pink-800 border border-pink-200" title="Leave For Problem">LFP = Leave</span>
                        <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 border border-blue-200" title="Rest">R = Rest</span>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-gray-200" style={{ maxHeight: '70vh' }}>
                    <table className="w-full text-xs text-left border-collapse">
                        <thead>
                            <tr>
                                <th className="p-2 border border-gray-200 sticky left-0 bg-white z-20 text-center font-bold text-ncp-primary shadow-[2px_0_5px_rgba(0,0,0,0.05)] w-10">SR</th>
                                <th className="p-2 border border-gray-200 sticky left-10 bg-white z-20 font-bold text-ncp-primary shadow-[2px_0_5px_rgba(0,0,0,0.05)] min-w-[150px]">Name</th>
                                {Array.from({ length: daysInMonth }).map((_, i) => {
                                    const dateObj = new Date(year, month, i + 1);
                                    const dayName = daysOfWeek[dateObj.getDay()];
                                    return (
                                        <th key={i} className={`${dayName === 'Sun' ? 'bg-red-50' : 'bg-white'} border border-gray-200 p-1 text-center min-w-[50px]`}>
                                            <div className="text-xs font-bold text-ncp-primary">{i + 1}</div>
                                            <div className="text-[0.6rem] text-gray-500 uppercase">{dayName}</div>
                                        </th>
                                    );
                                })}
                                <th className="p-2 border border-gray-200 sticky right-0 bg-white z-20 font-bold text-ncp-primary text-center shadow-[-2px_0_5px_rgba(0,0,0,0.05)]">Total OT</th>
                            </tr>
                        </thead>
                        <tbody>
                            {db.drivers.length === 0 ? (
                                <tr><td colSpan={daysInMonth + 3} className="text-center p-4">No drivers found.</td></tr>
                            ) : db.drivers.map((driver, idx) => {
                                let totalOTAmount = 0;
                                return (
                                    <tr key={idx}>
                                        <td className="p-2 border border-gray-200 sticky left-0 bg-white z-10 text-center shadow-[2px_0_5px_rgba(0,0,0,0.05)]">{idx + 1}</td>
                                        <td className="p-2 border border-gray-200 sticky left-10 bg-white z-10 font-medium text-gray-700 shadow-[2px_0_5px_rgba(0,0,0,0.05)] whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">{driver.name}</td>
                                        {Array.from({ length: daysInMonth }).map((_, i) => {
                                            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
                                            const record = db.attendance.find(r => r.date === dateStr && r.driver === driver.name);
                                            const status = record ? record.status : '';
                                            const otHrs = record ? (Number(record.ot_hours) || 0) : 0;
                                            
                                            const dateObj = new Date(year, month, i + 1);
                                            const isWeekend = (dateObj.getDay() === 0 || dateObj.getDay() === 6);
                                            totalOTAmount += (otHrs * (isWeekend ? 100 : 80));

                                            return (
                                                <td key={i} className="border border-gray-200 p-0 align-top h-12">
                                                    <div className="flex flex-col h-full">
                                                        <select
                                                            className={`w-full text-center text-xs font-bold appearance-none bg-transparent cursor-pointer border-b border-gray-100 h-1/2 focus:outline-none status-${status || 'default'}`}
                                                            value={status as string}
                                                            onChange={(e) => handleUpdate(driver.name as string, dateStr, 'status', e.target.value)}
                                                        >
                                                            <option value="">-</option>
                                                            <option value="P">P</option>
                                                            <option value="A">A</option>
                                                            <option value="M">M</option>
                                                            <option value="C">C</option>
                                                            <option value="LFP">L</option>
                                                            <option value="R">R</option>
                                                        </select>
                                                        <input
                                                            type="number"
                                                            className="w-full text-center text-[0.65rem] h-1/2 bg-white focus:outline-none"
                                                            value={otHrs || ''}
                                                            placeholder="OT"
                                                            min="0"
                                                            onChange={(e) => handleUpdate(driver.name as string, dateStr, 'ot', e.target.value)}
                                                        />
                                                    </div>
                                                </td>
                                            );
                                        })}
                                        <td className="p-2 border border-gray-200 sticky right-0 bg-white z-10 text-center font-bold text-gray-800 shadow-[-2px_0_5px_rgba(0,0,0,0.05)]">{totalOTAmount}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                <div className="mt-3 text-right">
                    <small className="text-gray-500">Overtime: Sat/Sun = Rs 100/hr, Others = Rs 80/hr</small>
                </div>
            </div>
        </div>
    );
};

export default AttendanceView;