import React from 'react';
import { Database, GenericRecord } from '../types';

interface PolMonthlyViewProps {
    db: Database;
    onAdd: () => void;
    onUpdate: (updatedDb: Database) => void;
}

const PolMonthlyView: React.FC<PolMonthlyViewProps> = ({ db, onAdd, onUpdate }) => {
    const months = ['jul', 'aug', 'sep', 'oct', 'nov', 'dec', 'jan', 'feb', 'mar', 'apr', 'may', 'jun'];
    const monthLabels = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const monthKeyMap: Record<string, string> = {
        'jul': 'July', 'aug': 'August', 'sep': 'September', 'oct': 'October', 'nov': 'November', 'dec': 'December',
        'jan': 'January', 'feb': 'February', 'mar': 'March', 'apr': 'April', 'may': 'May', 'jun': 'June'
    };

    const getRowTotal = (row: GenericRecord) => {
        return months.reduce((acc, m) => acc + (Number(row[m]) || 0), 0);
    };

    const handleCellEdit = (index: number, field: string, value: string) => {
        const newData = [...(db.pol_monthly || [])];
        newData[index] = { ...newData[index], [field]: parseFloat(value) || 0 };
        onUpdate({ ...db, pol_monthly: newData });
    };

    const handleDelete = (index: number) => {
        if(window.confirm("Are you sure?")) {
            const newData = [...db.pol_monthly];
            newData.splice(index, 1);
            onUpdate({ ...db, pol_monthly: newData });
        }
    };

    const getPsoCharges = () => {
        const charges: Record<string, number> = {};
        let total = 0;
        months.forEach(m => {
            const report = db.pol_report.find(r => r.month === monthKeyMap[m]);
            if (report) {
                const val = (Number(report.ent_petrol_pso) || 0) + 
                            (Number(report.shift_diesel_pso) || 0) + 
                            (Number(report.gen_petrol_pso) || 0) + 
                            (Number(report.gen_diesel_pso) || 0);
                charges[m] = val;
                total += val;
            } else {
                charges[m] = 0;
            }
        });
        return { monthly: charges, total };
    };
    const psoData = getPsoCharges();

    const getRecords = (category: string, fuelType?: string) => {
        return (db.pol_monthly || []).map((r, i) => ({ ...r, originalIndex: i } as GenericRecord & { originalIndex: number }))
            .filter(r => {
                const catMatch = r.category === category;
                const fuelMatch = fuelType ? r.fuel_type === fuelType : true;
                return catMatch && fuelMatch;
            });
    };

    const adminPetrol = getRecords('Admin / General', 'Petrol');
    const adminDiesel = getRecords('Admin / General', 'Diesel');
    const shiftDiesel = getRecords('Shift', 'Diesel');

    const calculateSectionTotal = (records: GenericRecord[]) => {
        const monthlyTotals: Record<string, number> = {};
        months.forEach(m => monthlyTotals[m] = 0);
        let grandTotal = 0;
        let grandLimit = 0;
        let grandBalance = 0;

        records.forEach(r => {
            months.forEach(m => monthlyTotals[m] += (Number(r[m]) || 0));
            const rowTot = getRowTotal(r);
            grandTotal += rowTot;
            const limit = Number(r.limit || 0);
            grandLimit += limit;
            grandBalance += ((limit * 12) - rowTot);
        });
        return { monthlyTotals, grandTotal, grandLimit, grandBalance };
    };

    const adminPetrolTotals = calculateSectionTotal(adminPetrol);
    const adminDieselTotals = calculateSectionTotal(adminDiesel);
    const shiftDieselTotals = calculateSectionTotal(shiftDiesel);

    const totalDiesel = adminDieselTotals.grandTotal + shiftDieselTotals.grandTotal;
    const totalPetrol = adminPetrolTotals.grandTotal;
    const grandTotalAll = totalDiesel + totalPetrol;

    const renderSection = (title: string, records: (GenericRecord & { originalIndex: number })[], totals: any, fuelLabel: string, showTotalRow = true) => (
        <>
            {title && (
                <tr className="bg-slate-50">
                    <td colSpan={19} className="border-b border-slate-200 p-3 text-left font-bold text-ncp-primary uppercase tracking-wider">{title}</td>
                </tr>
            )}
            {records.map((row, i) => {
                const total = getRowTotal(row);
                const limit = Number(row.limit || 0);
                const balance = (limit * 12) - total;
                return (
                    <tr key={i} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="border-b border-r border-slate-100 p-2 text-slate-500 bg-slate-50/50">{i + 1}</td>
                        <td className="border-b border-r border-slate-100 p-2 text-left text-slate-700 whitespace-nowrap">{row.type_of_veh}</td>
                        <td className="border-b border-r border-slate-100 p-2 font-bold text-slate-700 whitespace-nowrap">{row.held_vehs || row.reg_no}</td>
                        <td className={`border-b border-r border-slate-100 p-2 text-xs uppercase font-bold ${row.fuel_type === 'Petrol' ? 'text-green-600 bg-green-50/30' : 'text-amber-600 bg-amber-50/30'}`}>{fuelLabel}</td>
                        {months.map(m => (
                            <td key={m} className="border-b border-r border-slate-100 p-0 w-12">
                                <input 
                                    type="number" 
                                    className="table-input text-center text-xs"
                                    value={row[m] || ''}
                                    onChange={(e) => handleCellEdit(row.originalIndex, m, e.target.value)}
                                />
                            </td>
                        ))}
                        <td className="border-b border-r border-slate-100 p-2 font-bold bg-slate-50 text-slate-800">{total}</td>
                        <td className="border-b border-r border-slate-100 p-2 font-bold text-slate-500">{limit}</td>
                        <td className={`border-b border-r border-slate-100 p-2 font-bold ${balance < 0 ? 'text-red-600' : 'text-green-600'}`}>{balance}</td>
                        <td className="border-b border-slate-100 p-0 text-center">
                            <button className="text-red-400 hover:text-red-600 p-2 opacity-0 group-hover:opacity-100 transition" onClick={() => handleDelete(row.originalIndex)}><i className="fas fa-times"></i></button>
                        </td>
                    </tr>
                );
            })}
            {showTotalRow && (
                <tr className="bg-slate-100 font-bold text-slate-700 border-t border-slate-200">
                    <td colSpan={4} className="border-r border-slate-200 p-2 text-right uppercase text-xs tracking-wider">Total ({fuelLabel})</td>
                    {months.map(m => (
                        <td key={m} className="border-r border-slate-200 p-2 text-center text-xs">{totals.monthlyTotals[m] || '-'}</td>
                    ))}
                    <td className="border-r border-slate-200 p-2 text-center">{totals.grandTotal}</td>
                    <td className="border-r border-slate-200 p-2 text-center">{totals.grandLimit}</td>
                    <td className="p-2 text-center">{totals.grandBalance}</td>
                    <td></td>
                </tr>
            )}
        </>
    );

    return (
        <div id="view-pol-monthly" className="content-section">
             <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 flex flex-col h-[calc(100vh-140px)]">
                <div className="flex justify-between items-center mb-6 no-print shrink-0">
                    <div>
                        <h5 className="text-xl font-bold text-ncp-primary">POL Limit & Authorization</h5>
                        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wide">Admin / General & Shift Vehs (FY 2024-25)</p>
                    </div>
                    <button className="bg-ncp-primary text-white py-2 px-4 rounded-lg hover:bg-ncp-dark transition shadow-sm font-medium text-sm" onClick={onAdd}>
                        <i className="fas fa-plus me-2"></i> Add Vehicle
                    </button>
                </div>

                <div className="flex-1 overflow-auto border border-slate-200 rounded-lg shadow-inner bg-slate-50/30">
                    <table className="w-full text-xs text-center border-collapse min-w-[1200px]">
                        <thead className="sticky top-0 z-10 bg-slate-100 shadow-sm border-b border-slate-200">
                            <tr className="text-slate-600 font-bold uppercase tracking-wider">
                                <th className="border-r border-slate-200 p-3 w-12">Sr</th>
                                <th className="border-r border-slate-200 p-3 min-w-[120px]">Type</th>
                                <th className="border-r border-slate-200 p-3 min-w-[100px]">Registration</th>
                                <th className="border-r border-slate-200 p-3">Fuel</th>
                                {monthLabels.map(m => (
                                    <th key={m} className="border-r border-slate-200 p-3">{m}</th>
                                ))}
                                <th className="border-r border-slate-200 p-3 bg-slate-200">Total</th>
                                <th className="border-r border-slate-200 p-3 bg-slate-200">Limit</th>
                                <th className="border-r border-slate-200 p-3 bg-slate-200">Bal</th>
                                <th className="p-3 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {renderSection('Admin / General Vehicles', adminPetrol, adminPetrolTotals, 'Petrol', false)}
                            {renderSection('', adminDiesel, adminDieselTotals, 'Diesel', false)}

                            <tr className="bg-green-50/50 font-bold text-green-800 border-t border-slate-200">
                                <td colSpan={4} className="border-r border-slate-200 p-2 text-right text-xs uppercase tracking-wide">Subtotal (Petrol)</td>
                                {months.map(m => <td key={m} className="border-r border-slate-200 p-2">{adminPetrolTotals.monthlyTotals[m] || '-'}</td>)}
                                <td className="border-r border-slate-200 p-2">{adminPetrolTotals.grandTotal}</td>
                                <td className="border-r border-slate-200 p-2">{adminPetrolTotals.grandLimit}</td>
                                <td className="p-2">{adminPetrolTotals.grandBalance}</td>
                                <td></td>
                            </tr>
                            <tr className="bg-amber-50/50 font-bold text-amber-800 border-t border-slate-200">
                                <td colSpan={4} className="border-r border-slate-200 p-2 text-right text-xs uppercase tracking-wide">Subtotal (Diesel)</td>
                                {months.map(m => <td key={m} className="border-r border-slate-200 p-2">{adminDieselTotals.monthlyTotals[m] || '-'}</td>)}
                                <td className="border-r border-slate-200 p-2">{adminDieselTotals.grandTotal}</td>
                                <td className="border-r border-slate-200 p-2">{adminDieselTotals.grandLimit}</td>
                                <td className="p-2">{adminDieselTotals.grandBalance}</td>
                                <td></td>
                            </tr>

                            {renderSection('Shift Vehicles', shiftDiesel, shiftDieselTotals, 'Diesel', true)}

                            <tr className="bg-slate-800 text-white font-bold">
                                <td colSpan={16} className="border-r border-slate-600 p-3 text-right uppercase tracking-wider">Grand Total Consumption</td>
                                <td className="border-r border-slate-600 p-3 text-lg">{grandTotalAll}</td>
                                <td colSpan={3} className="p-3"></td>
                            </tr>

                            {/* PSO Charges */}
                             <tr className="bg-yellow-50 text-slate-700 font-bold border-t-2 border-slate-300">
                                <td colSpan={4} className="border-r border-slate-200 p-3 text-center uppercase tracking-wide">PSO Charges (Rs)</td>
                                {months.map(m => <td key={m} className="border-r border-slate-200 p-3 text-right">{psoData.monthly[m] ? psoData.monthly[m].toLocaleString() : '-'}</td>)}
                                <td className="border-r border-slate-200 p-3 text-right bg-yellow-100">{psoData.total.toLocaleString()}</td>
                                <td colSpan={3}></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PolMonthlyView;