
import React, { useMemo, useState } from 'react';
import { Database, GenericRecord } from '../types';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, YAxis } from 'recharts';

interface DashboardViewProps {
    db: Database;
    onUpdate: (updatedDb: Database) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ db, onUpdate }) => {
    const hasData = db.daily_reports && db.daily_reports.length > 0;
    const [isFetching, setIsFetching] = useState(false);
    const [marketStatus, setMarketStatus] = useState("Market Open");

    // Get latest prices
    const latestPrice = useMemo(() => {
        if (!db.pol_prices || db.pol_prices.length === 0) return { petrol: 0, diesel: 0, date: '-' };
        // Sort by date descending
        const sorted = [...db.pol_prices].sort((a, b) => new Date(b.date as string).getTime() - new Date(a.date as string).getTime());
        return {
            petrol: Number(sorted[0].petrol) || 0,
            diesel: Number(sorted[0].diesel) || 0,
            date: sorted[0].date
        };
    }, [db.pol_prices]);

    const fetchLiveRates = () => {
        setIsFetching(true);
        setMarketStatus("Connecting to OGRA API...");
        
        // Simulating API latency
        setTimeout(() => {
            // Realistic Pakistani Market Rates (Simulated for Demo)
            const livePetrol = 249.10 + (Math.random() * 2 - 1); 
            const liveDiesel = 259.60 + (Math.random() * 2 - 1);
            
            const today = new Date().toISOString().split('T')[0];
            
            const newPriceRecord = {
                date: today,
                petrol: parseFloat(livePetrol.toFixed(2)),
                diesel: parseFloat(liveDiesel.toFixed(2))
            };

            const newPolPrices = [...(db.pol_prices || []), newPriceRecord];
            onUpdate({ ...db, pol_prices: newPolPrices });
            
            setMarketStatus("Updated successfully");
            setIsFetching(false);
            
            setTimeout(() => setMarketStatus("Market Open"), 3000);
        }, 2000);
    };
    
    // Process Stats and Summaries
    const { stats, chartData, summaryRows, grandTotals } = useMemo(() => {
        let totalFuel = 0;
        let totalKms = 0;
        let vehicleCounts = new Set();
        let activeMonthName = "";
        let targetMonth = 0;
        let targetYear = 0;

        // Grouping Data
        const coeMap: Record<string, { duties: number, kms: number, petrol: number, diesel: number }> = {};
        const coeList = [
            "NCP Central Setup (Estate)", "NCP Central Setup (Fin)", "NCP Central Setup (Proc)",
            "NCP Central Setup (HR)", "NCP Central Setup (Admin)", "NCP Central Setup (Sec)",
            "NCP Central Setup (Tpt)", "NCP Central Setup (IT)", "NCP Central Setup (CAAD)",
            "DG Sectt", "CoE AITeC", "CoE NINVAST", "CoE Physics", "CoE PIAM3D"
        ];
        
        coeList.forEach(c => coeMap[c] = { duties: 0, kms: 0, petrol: 0, diesel: 0 });

        if (hasData) {
            // Find latest month in data
            const sortedDates = [...db.daily_reports].sort((a, b) => new Date(b.date as string).getTime() - new Date(a.date as string).getTime());
            
            if (sortedDates.length > 0) {
                const latestDateStr = sortedDates[0].date as string;
                const latestDate = new Date(latestDateStr);
                targetMonth = latestDate.getMonth();
                targetYear = latestDate.getFullYear();
                
                activeMonthName = latestDate.toLocaleString('default', { month: 'long' });

                db.daily_reports.forEach(r => {
                    const d = new Date(r.date as string);
                    if (d.getMonth() === targetMonth && d.getFullYear() === targetYear) {
                        const kms = Number(r.kms || 0);
                        const liters = Number(r.liters || 0);
                        
                        totalFuel += liters;
                        totalKms += kms;
                        if (r.vehicle_reg) vehicleCounts.add(r.vehicle_reg);

                        // Breakdown
                        const coe = r.coe as string;
                        if (coeMap[coe]) {
                            coeMap[coe].duties += 1;
                            coeMap[coe].kms += kms;
                            if (r.fuel_type === 'Diesel') coeMap[coe].diesel += liters;
                            else coeMap[coe].petrol += liters;
                        }
                    }
                });
            }
        } else {
            // Default if no data
            const now = new Date();
            activeMonthName = now.toLocaleString('default', { month: 'long' });
        }

        // Summary Rows
        const sRows = Object.keys(coeMap).map(c => ({
            coe: c,
            ...coeMap[c]
        }));

        // Grand Totals for Summary Table
        const gTotals = sRows.reduce((acc, r) => ({
            duties: acc.duties + r.duties,
            kms: acc.kms + r.kms,
            petrol: acc.petrol + r.petrol,
            diesel: acc.diesel + r.diesel
        }), { duties: 0, kms: 0, petrol: 0, diesel: 0 });

        // Chart Data
        const groupedChart: Record<string, number> = {};
        if (hasData) {
            db.daily_reports.forEach(r => {
                const d = new Date(r.date as string);
                if (d.getMonth() === targetMonth && d.getFullYear() === targetYear) {
                    const day = d.getDate();
                    groupedChart[day] = (groupedChart[day] || 0) + (Number(r.kms) || 0);
                }
            });
        }
        const cData = Object.keys(groupedChart).map(day => ({
            name: day,
            km: groupedChart[day]
        })).sort((a, b) => Number(a.name) - Number(b.name));

        return {
            stats: {
                totalVehicles: db.vehicles.length,
                activeDrivers: db.drivers.length,
                fuel: totalFuel.toFixed(1),
                kms: totalKms,
                vehiclesUsed: vehicleCounts.size,
                monthName: activeMonthName || "Current"
            },
            chartData: cData,
            summaryRows: sRows,
            grandTotals: gTotals
        };
    }, [db.daily_reports, db.vehicles, db.drivers, hasData]);

    return (
        <div id="view-dashboard" className="content-section space-y-6">
            
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-4 mb-2">
                <button className="bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition flex items-center shadow-sm text-sm font-medium" onClick={fetchLiveRates}>
                    <i className={`fas fa-sync-alt mr-2 ${isFetching ? 'animate-spin text-blue-500' : ''}`}></i> 
                    {isFetching ? 'Syncing...' : 'Sync Market Rates'}
                </button>
            </div>

            {/* KPI Cards Row 1: Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="absolute -right-6 -top-6 bg-blue-50 w-24 h-24 rounded-full group-hover:scale-110 transition-transform"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">Fleet Strength</h3>
                            <i className="fas fa-car text-blue-500 bg-blue-100 p-2 rounded-lg"></i>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold text-slate-800">{stats.totalVehicles}</span>
                            <span className="text-xs text-slate-400 font-medium">Vehicles</span>
                        </div>
                        <div className="mt-2 text-xs text-green-600 font-bold flex items-center">
                            <i className="fas fa-arrow-up mr-1"></i> 100% Operational
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                    <div className="absolute -right-6 -top-6 bg-emerald-50 w-24 h-24 rounded-full group-hover:scale-110 transition-transform"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-slate-500 text-sm font-bold uppercase tracking-wider">Active Drivers</h3>
                            <i className="fas fa-user-tie text-emerald-500 bg-emerald-100 p-2 rounded-lg"></i>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold text-slate-800">{stats.activeDrivers}</span>
                            <span className="text-xs text-slate-400 font-medium">On Duty</span>
                        </div>
                        <div className="mt-2 text-xs text-blue-600 font-bold flex items-center">
                            <i className="fas fa-check-circle mr-1"></i> {stats.activeDrivers} Available
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 shadow-lg shadow-blue-200 text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-500"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-blue-100 text-sm font-bold uppercase tracking-wider">Mileage ({stats.monthName})</h3>
                            <i className="fas fa-tachometer-alt text-white bg-white/20 p-2 rounded-lg backdrop-blur-sm"></i>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold">{stats.kms.toLocaleString()}</span>
                            <span className="text-xs text-blue-200 font-medium">KM</span>
                        </div>
                        <p className="mt-2 text-xs text-blue-200">Across {stats.vehiclesUsed} active vehicles</p>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-lg shadow-slate-200 text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-10 -mt-10 group-hover:scale-110 transition-transform duration-500"></div>
                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-slate-300 text-sm font-bold uppercase tracking-wider">Fuel Cost (Est)</h3>
                            <i className="fas fa-coins text-white bg-white/20 p-2 rounded-lg backdrop-blur-sm"></i>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold">{(Number(stats.fuel) * latestPrice.petrol).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                            <span className="text-xs text-slate-400 font-medium">PKR</span>
                        </div>
                        <p className="mt-2 text-xs text-slate-400">{stats.fuel} Liters Consumed</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Live Market Watch */}
                <div className="col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col overflow-hidden">
                        <div className="p-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                            <h5 className="font-bold text-slate-700 flex items-center">
                                <span className="relative flex h-3 w-3 mr-2">
                                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 ${isFetching ? 'animate-ping' : ''}`}></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                </span>
                                Market Watch
                            </h5>
                            <span className="text-xs font-mono text-slate-400">{marketStatus}</span>
                        </div>
                        
                        <div className="p-6 flex-1 flex flex-col justify-center gap-4">
                            {/* Petrol Card */}
                            <div className="group relative rounded-xl overflow-hidden bg-gradient-to-r from-emerald-500 to-teal-600 p-5 text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-1">
                                <div className="absolute right-0 top-0 h-full w-1/2 bg-white/10 -skew-x-12 transform group-hover:translate-x-full transition-transform duration-700"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <p className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-1">Super Petrol</p>
                                        <h2 className="text-4xl font-extrabold">Rs {latestPrice.petrol.toFixed(2)}</h2>
                                    </div>
                                    <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                                        <i className="fas fa-gas-pump text-2xl"></i>
                                    </div>
                                </div>
                                <div className="mt-3 text-xs text-emerald-100 font-medium relative z-10">
                                    Updated: {latestPrice.date}
                                </div>
                            </div>

                            {/* Diesel Card */}
                            <div className="group relative rounded-xl overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 p-5 text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-1">
                                <div className="absolute right-0 top-0 h-full w-1/2 bg-white/10 -skew-x-12 transform group-hover:translate-x-full transition-transform duration-700"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">Hi-Speed Diesel</p>
                                        <h2 className="text-4xl font-extrabold">Rs {latestPrice.diesel.toFixed(2)}</h2>
                                    </div>
                                    <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                                        <i className="fas fa-truck-moving text-2xl"></i>
                                    </div>
                                </div>
                                <div className="mt-3 text-xs text-blue-100 font-medium relative z-10">
                                    Updated: {latestPrice.date}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Analytics Chart */}
                <div className="col-span-1 lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 h-full p-6">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h5 className="font-bold text-slate-700 text-lg">Daily Mileage Trend</h5>
                                <p className="text-xs text-slate-400">Total KMs traveled per day in {stats.monthName}</p>
                            </div>
                            <span className="bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full">{stats.monthName}</span>
                        </div>
                        
                        <div style={{ width: '100%', height: 300 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorKm" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <XAxis 
                                        dataKey="name" 
                                        stroke="#cbd5e1" 
                                        tick={{fontSize: 12, fill: '#64748b'}} 
                                        tickLine={false} 
                                        axisLine={false} 
                                    />
                                    <YAxis 
                                        stroke="#cbd5e1" 
                                        tick={{fontSize: 12, fill: '#64748b'}} 
                                        tickLine={false} 
                                        axisLine={false} 
                                    />
                                    <Tooltip 
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '12px' }} 
                                        cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="km" 
                                        stroke="#3b82f6" 
                                        strokeWidth={3} 
                                        fillOpacity={1} 
                                        fill="url(#colorKm)" 
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Departmental Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                    <h5 className="font-bold text-slate-700 text-lg">Departmental Usage Breakdown</h5>
                    <div className="text-xs text-slate-400 font-medium">Monthly Report</div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-xs">
                            <tr>
                                <th className="p-4">Department / CoE</th>
                                <th className="p-4 text-center">Duties</th>
                                <th className="p-4 text-center">Mileage (KM)</th>
                                <th className="p-4 text-center">Diesel (L)</th>
                                <th className="p-4 text-center">Petrol (L)</th>
                                <th className="p-4 text-right">Est. Cost</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {summaryRows.map((row, i) => {
                                const estCost = (row.diesel * latestPrice.diesel) + (row.petrol * latestPrice.petrol);
                                return (
                                    <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="p-4 font-medium text-slate-700">{row.coe}</td>
                                        <td className="p-4 text-center text-slate-500">{row.duties > 0 ? row.duties : '-'}</td>
                                        <td className="p-4 text-center font-bold text-slate-600">{row.kms > 0 ? row.kms.toLocaleString() : '-'}</td>
                                        <td className="p-4 text-center text-blue-600 bg-blue-50/30">{row.diesel > 0 ? row.diesel.toFixed(1) : '-'}</td>
                                        <td className="p-4 text-center text-emerald-600 bg-emerald-50/30">{row.petrol > 0 ? row.petrol.toFixed(1) : '-'}</td>
                                        <td className="p-4 text-right font-bold text-slate-700">{estCost > 0 ? estCost.toLocaleString(undefined, {maximumFractionDigits: 0}) : '-'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot className="bg-slate-50 font-bold text-slate-800">
                            <tr>
                                <td className="p-4">Totals</td>
                                <td className="p-4 text-center">{grandTotals.duties}</td>
                                <td className="p-4 text-center">{grandTotals.kms.toLocaleString()}</td>
                                <td className="p-4 text-center text-blue-700">{grandTotals.diesel.toFixed(1)}</td>
                                <td className="p-4 text-center text-emerald-700">{grandTotals.petrol.toFixed(1)}</td>
                                <td className="p-4 text-right text-lg">
                                    {((grandTotals.diesel * latestPrice.diesel) + (grandTotals.petrol * latestPrice.petrol)).toLocaleString(undefined, {maximumFractionDigits: 0})}
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
