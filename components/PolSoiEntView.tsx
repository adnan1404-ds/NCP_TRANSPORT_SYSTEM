
import React, { useState } from 'react';
import { Database } from '../types';

interface PolSoiEntViewProps {
    db: Database;
    onUpdate: (updatedDb: Database) => void;
}

const PolSoiEntView: React.FC<PolSoiEntViewProps> = ({ db, onUpdate }) => {
    const [selectedYear, setSelectedYear] = useState(2025);
    const [selectedVehicle, setSelectedVehicle] = useState(db.vehicles.length > 0 ? db.vehicles[0].reg_no as string : "");

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentVehicle = db.vehicles.find(v => v.reg_no === selectedVehicle);

    const getDailyEntry = (monthIndex: number, day: number) => {
        const dateStr = `${selectedYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return db.pol_soi_entries.find(e => e.vehicle_reg === selectedVehicle && e.date === dateStr);
    };

    const getMonthlyRecord = (monthIndex: number) => {
        const monthYear = `${selectedYear}-${String(monthIndex + 1).padStart(2, '0')}`;
        return db.pol_soi_monthly.find(m => m.vehicle_reg === selectedVehicle && m.month_year === monthYear);
    };

    const calculateMonthSummary = (monthIndex: number) => {
        let totalPurchaseQty = 0;
        let totalPurchaseAmt = 0;

        const daysInMonth = new Date(selectedYear, monthIndex + 1, 0).getDate();
        for (let d = 1; d <= daysInMonth; d++) {
            const entry = getDailyEntry(monthIndex, d);
            if (entry) {
                totalPurchaseQty += Number(entry.qty || 0);
                totalPurchaseAmt += Number(entry.amount || 0);
            }
        }

        const monthlyRec = getMonthlyRecord(monthIndex);
        let openingBalance = 0;
        if (monthIndex === 0) {
            openingBalance = Number(monthlyRec?.opening_balance || 0);
        } else {
            const prevMonthRec = getMonthlyRecord(monthIndex - 1);
            openingBalance = Number(prevMonthRec?.fuel_in_tank || 0);
        }

        const totalFuel = openingBalance + totalPurchaseQty;
        const meterStart = Number(monthlyRec?.meter_start || 0);
        const meterEnd = Number(monthlyRec?.meter_end || 0);
        const fuelInTank = Number(monthlyRec?.fuel_in_tank || 0);
        const consumed = totalFuel - fuelInTank;
        const mileage = meterEnd - meterStart;
        const average = consumed > 0 ? (mileage / consumed) : 0;

        return { totalPurchaseQty, totalPurchaseAmt, openingBalance, totalFuel, meterStart, meterEnd, mileage, consumed, fuelInTank, average };
    };

    const handleDailyChange = (monthIndex: number, day: number, field: string, value: string) => {
        const dateStr = `${selectedYear}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        let entries = [...(db.pol_soi_entries || [])];
        const idx = entries.findIndex(e => e.vehicle_reg === selectedVehicle && e.date === dateStr);
        let entry = idx >= 0 ? { ...entries[idx] } : { vehicle_reg: selectedVehicle, date: dateStr };
        if (['odometer', 'qty', 'amount'].includes(field)) entry[field] = parseFloat(value) || 0;
        else entry[field] = value;
        if (idx >= 0) entries[idx] = entry; else entries.push(entry);
        onUpdate({ ...db, pol_soi_entries: entries });
    };

    const handleMonthlyChange = (monthIndex: number, field: string, value: string) => {
        const monthYear = `${selectedYear}-${String(monthIndex + 1).padStart(2, '0')}`;
        let records = [...(db.pol_soi_monthly || [])];
        const idx = records.findIndex(m => m.vehicle_reg === selectedVehicle && m.month_year === monthYear);
        let record = idx >= 0 ? { ...records[idx] } : { vehicle_reg: selectedVehicle, month_year: monthYear };
        record[field] = parseFloat(value) || 0;
        if (idx >= 0) records[idx] = record; else records.push(record);
        onUpdate({ ...db, pol_soi_monthly: records });
    };

    const renderMonthColumn = (monthIndex: number) => {
        const summary = calculateMonthSummary(monthIndex);
        const monthShort = months[monthIndex];
        const daysInMonth = new Date(selectedYear, monthIndex + 1, 0).getDate();

        return (
            <div className="flex-none w-[450px] border-r border-slate-200">
                <div className="bg-slate-100 border-b border-slate-200 font-bold text-center py-2 text-slate-700 text-sm uppercase">
                    {monthShort}-{selectedYear.toString().slice(-2)}
                </div>
                
                <div className="grid grid-cols-5 text-[10px] border-b border-slate-200 bg-white">
                    <div className="p-1 border-r border-slate-100"></div>
                    <div className="p-1 border-r border-slate-100"></div>
                    <div className="p-1 border-r border-slate-100"></div>
                    <div className="p-1 border-r border-slate-100 text-center font-bold text-amber-600 bg-amber-50/50">{summary.totalPurchaseQty.toFixed(2)}</div>
                    <div className="p-1 text-center font-bold bg-blue-50 text-blue-600">{summary.totalPurchaseAmt.toLocaleString()}</div>
                </div>

                <div className="grid grid-cols-5 text-[10px] bg-slate-50 border-b border-slate-200 font-bold text-center h-8 items-center text-slate-500 uppercase tracking-wide">
                    <div className="border-r border-slate-200">Date</div>
                    <div className="border-r border-slate-200">Odometer</div>
                    <div className="border-r border-slate-200">Voucher</div>
                    <div className="border-r border-slate-200">Qty</div>
                    <div>Amount</div>
                </div>

                <div className="bg-white">
                    {Array.from({ length: 31 }).map((_, i) => {
                        const day = i + 1;
                        if (day > daysInMonth) return <div key={i} className="h-7 border-b border-slate-100 bg-slate-50/30"></div>;

                        const entry = getDailyEntry(monthIndex, day);
                        const dateDisplay = `${String(day).padStart(2,'0')}`;

                        return (
                            <div key={i} className="grid grid-cols-5 text-[11px] h-7 border-b border-slate-100 hover:bg-blue-50/50 items-center transition-colors">
                                <div className="text-center text-slate-400 border-r border-slate-100">{dateDisplay}</div>
                                <input className="text-center w-full bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-100 border-r border-slate-100 text-slate-600 font-mono" 
                                    value={entry?.odometer || ''} 
                                    onChange={(e) => handleDailyChange(monthIndex, day, 'odometer', e.target.value)} 
                                />
                                <input className="text-center w-full bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-100 border-r border-slate-100 text-slate-500" 
                                    value={entry?.voucher_no || ''} 
                                    onChange={(e) => handleDailyChange(monthIndex, day, 'voucher_no', e.target.value)} 
                                />
                                <input className="text-center w-full bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-100 border-r border-slate-100 font-bold text-amber-600" 
                                    value={entry?.qty || ''} 
                                    onChange={(e) => handleDailyChange(monthIndex, day, 'qty', e.target.value)} 
                                />
                                <input className="text-right w-full bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-100 px-2 text-slate-600" 
                                    value={entry?.amount || ''} 
                                    onChange={(e) => handleDailyChange(monthIndex, day, 'amount', e.target.value)} 
                                />
                            </div>
                        );
                    })}
                </div>

                <div className="bg-slate-50 text-[11px] border-t-2 border-slate-200">
                    <div className="flex justify-between p-1.5 border-b border-slate-200">
                        <span className="font-bold text-slate-600">Total Purchase (Fuel)</span>
                        <span className="font-bold text-amber-600">{summary.totalPurchaseQty.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200 bg-blue-50/50">
                        <span className="font-bold text-blue-800">Balance B/F (Fuel)</span>
                        {monthIndex === 0 ? (
                            <input className="w-16 text-right bg-white border border-blue-200 rounded px-1 text-blue-700 font-bold" 
                                value={getMonthlyRecord(0)?.opening_balance || 0}
                                onChange={(e) => handleMonthlyChange(0, 'opening_balance', e.target.value)}
                            />
                        ) : (
                            <span className="text-blue-700 font-bold">{summary.openingBalance}</span>
                        )}
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200 font-bold bg-slate-100">
                        <span className="text-slate-700">Total Fuel</span>
                        <span className="text-slate-800">{summary.totalFuel.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200 bg-white">
                        <span className="text-slate-500">Meter 1st</span>
                        <input className="w-20 text-right bg-slate-50 border border-slate-200 rounded px-1 focus:bg-white focus:ring-1 focus:ring-blue-200" 
                            value={getMonthlyRecord(monthIndex)?.meter_start || ''}
                            onChange={(e) => handleMonthlyChange(monthIndex, 'meter_start', e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200 bg-white">
                        <span className="text-slate-500">Meter 31st</span>
                        <input className="w-20 text-right bg-slate-50 border border-slate-200 rounded px-1 focus:bg-white focus:ring-1 focus:ring-blue-200" 
                            value={getMonthlyRecord(monthIndex)?.meter_end || ''}
                            onChange={(e) => handleMonthlyChange(monthIndex, 'meter_end', e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200 font-bold bg-slate-100">
                        <span className="text-slate-700">Total Mileage</span>
                        <span className="text-blue-600">{summary.mileage}</span>
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200">
                        <span className="text-slate-600">Total Consumed</span>
                        <span className="text-amber-600 font-medium">{summary.consumed.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between p-1.5 border-b border-slate-200 bg-green-50/50">
                        <span className="font-bold text-green-800">Fuel in Tank</span>
                        <input className="w-16 text-right bg-white border border-green-200 rounded px-1 text-green-700 font-bold" 
                            value={getMonthlyRecord(monthIndex)?.fuel_in_tank || ''}
                            onChange={(e) => handleMonthlyChange(monthIndex, 'fuel_in_tank', e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between p-2 border-b border-slate-200 font-bold bg-slate-800 text-white">
                        <span>Average</span>
                        <span className="text-lg">{summary.average.toFixed(1)}</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div id="view-pol-soi-ent" className="content-section">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex flex-col h-[calc(100vh-140px)]">
                
                <div className="flex flex-wrap items-center gap-4 mb-4 border-b border-slate-100 pb-4 no-print shrink-0">
                    <div className="flex items-center gap-2">
                         <label className="font-bold text-slate-600 text-sm">Vehicle:</label>
                         <select 
                            className="border border-slate-300 rounded px-3 py-1.5 bg-white text-sm focus:outline-none focus:border-ncp-primary"
                            value={selectedVehicle}
                            onChange={(e) => setSelectedVehicle(e.target.value)}
                         >
                            {db.vehicles.map(v => <option key={v.reg_no} value={v.reg_no as string}>{v.reg_no} - {v.make_type}</option>)}
                         </select>
                    </div>
                    <div className="flex items-center gap-2">
                         <label className="font-bold text-slate-600 text-sm">Year:</label>
                         <input 
                            type="number" 
                            className="border border-slate-300 rounded px-3 py-1.5 w-20 bg-white text-sm focus:outline-none focus:border-ncp-primary"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                         />
                    </div>
                    <div className="ml-auto">
                        <button className="bg-ncp-gold text-white font-bold py-2 px-6 rounded-lg hover:bg-yellow-500 shadow-sm text-sm" onClick={() => window.print()}>
                            <i className="fas fa-print me-2"></i> Print Sheet
                        </button>
                    </div>
                </div>

                <div className="text-center mb-6 shrink-0">
                    <div className="inline-block bg-gradient-to-r from-blue-600 to-blue-500 text-white font-bold px-8 py-3 text-xl shadow-lg rounded-full">
                        Vehicle No. {selectedVehicle} <span className="opacity-75 text-sm font-normal ml-2">({currentVehicle?.make_type}) Model: {currentVehicle?.model}</span>
                    </div>
                </div>

                <div className="flex-1 overflow-auto border border-slate-200 rounded-lg shadow-inner bg-slate-50 relative">
                    <div className="flex min-w-max">
                        <div className="flex-none w-8 border-r border-slate-200 bg-slate-100 pt-[116px] sticky left-0 z-10 shadow-r"> 
                            {Array.from({ length: 31 }).map((_, i) => (
                                <div key={i} className="h-7 border-b border-slate-200 text-center text-[10px] text-slate-400 flex items-center justify-center font-bold">
                                    {i + 1}
                                </div>
                            ))}
                        </div>
                        {months.map((_, i) => renderMonthColumn(i))}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default PolSoiEntView;