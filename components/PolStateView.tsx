
import React from 'react';
import { Database } from '../types';

interface PolStateViewProps {
    db: Database;
    onAdd: () => void;
    onUpdate: (updatedDb: Database) => void;
}

const PolStateView: React.FC<PolStateViewProps> = ({ db, onAdd, onUpdate }) => {
    let tot_d24 = 0, tot_p24 = 0, tot_t24 = 0, tot_d25 = 0, tot_p25 = 0, tot_t25 = 0;

    const handleInputChange = (index: number, field: string, value: string) => {
        const newData = [...db.pol_state];
        newData[index] = { ...newData[index], [field]: parseFloat(value) || 0 };
        // Recalculate totals for row
        const row = newData[index];
        newData[index].t_24_25 = (Number(row.d_24_25) || 0) + (Number(row.p_24_25) || 0);
        newData[index].t_25_26 = (Number(row.d_25_26) || 0) + (Number(row.p_25_26) || 0);
        
        onUpdate({ ...db, pol_state: newData });
    };

    const rows = db.pol_state.map((row, index) => {
        tot_d24 += Number(row.d_24_25 || 0); tot_p24 += Number(row.p_24_25 || 0); tot_t24 += Number(row.t_24_25 || 0);
        tot_d25 += Number(row.d_25_26 || 0); tot_p25 += Number(row.p_25_26 || 0); tot_t25 += Number(row.t_25_26 || 0);
        return (
             <tr key={index} className="hover:bg-blue-50/30 transition-colors border-b border-slate-100">
                <td className="border-r border-slate-200 p-2 text-slate-500">{row.sr || index + 1}</td>
                <td className="border-r border-slate-200 p-2 font-bold text-slate-700">{row.month || '-'}</td>
                <td className="border-r border-slate-200 p-0">
                    <input className="w-full h-full p-2 text-center bg-transparent focus:bg-white focus:outline-none text-slate-600" 
                        value={row.d_24_25 || ''} onChange={e => handleInputChange(index, 'd_24_25', e.target.value)} />
                </td>
                <td className="border-r border-slate-200 p-0">
                    <input className="w-full h-full p-2 text-center bg-transparent focus:bg-white focus:outline-none text-slate-600" 
                        value={row.p_24_25 || ''} onChange={e => handleInputChange(index, 'p_24_25', e.target.value)} />
                </td>
                <td className="border-r border-slate-200 p-2 font-bold text-slate-800">{row.t_24_25 || 0}</td>
                <td className="border-r border-slate-200 p-0">
                     <input className="w-full h-full p-2 text-center bg-transparent focus:bg-white focus:outline-none text-slate-600" 
                        value={row.d_25_26 || ''} onChange={e => handleInputChange(index, 'd_25_26', e.target.value)} />
                </td>
                <td className="border-r border-slate-200 p-0">
                    <input className="w-full h-full p-2 text-center bg-transparent focus:bg-white focus:outline-none text-slate-600" 
                        value={row.p_25_26 || ''} onChange={e => handleInputChange(index, 'p_25_26', e.target.value)} />
                </td>
                <td className="p-2 font-bold text-ncp-primary">{row.t_25_26 || 0}</td>
            </tr>
        )
    })

    return (
        <div id="view-pol-state" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h5 className="text-lg font-bold text-ncp-primary">POL STATE (Yearly Comparison)</h5>
                    <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition shadow-sm" onClick={onAdd}><i className="fas fa-plus me-2"></i> Add Month Record</button>
                </div>
                
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full border-collapse text-sm text-center">
                        <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-xs tracking-wider">
                            <tr>
                                <th className="border-b border-r border-slate-200 p-3 align-middle" rowSpan={3}>Sr</th>
                                <th className="border-b border-r border-slate-200 p-3 align-middle" rowSpan={3}>Month</th>
                                <th className="border-b border-r border-slate-200 p-2" colSpan={3}>FY-2024-25</th>
                                <th className="border-b border-slate-200 p-2" colSpan={3}>FY-2025-26</th>
                            </tr>
                            <tr>
                                <th className="border-b border-r border-slate-200 p-2 text-slate-500">Diesel</th>
                                <th className="border-b border-r border-slate-200 p-2 text-slate-500">Petrol</th>
                                <th className="border-b border-r border-slate-200 p-2 text-slate-700">Total</th>
                                <th className="border-b border-r border-slate-200 p-2 text-slate-500">Diesel</th>
                                <th className="border-b border-r border-slate-200 p-2 text-slate-500">Petrol</th>
                                <th className="border-b border-slate-200 p-2 text-slate-700">Total</th>
                            </tr>
                            <tr className="text-[10px] text-slate-400 font-normal">
                                <th className="border-b border-r border-slate-200 p-1">Qty</th>
                                <th className="border-b border-r border-slate-200 p-1">Qty</th>
                                <th className="border-b border-r border-slate-200 p-1">Qty</th>
                                <th className="border-b border-r border-slate-200 p-1">Qty</th>
                                <th className="border-b border-r border-slate-200 p-1">Qty</th>
                                <th className="border-b border-slate-200 p-1">Qty</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">{rows}</tbody>
                        <tfoot className="font-bold bg-slate-50 text-slate-800 border-t border-slate-200">
                            <tr>
                                <td colSpan={2} className="border-r border-slate-200 p-3 text-right uppercase text-xs tracking-wider">Total</td>
                                <td className="border-r border-slate-200 p-3">{tot_d24}</td><td className="border-r border-slate-200 p-3">{tot_p24}</td><td className="border-r border-slate-200 p-3">{tot_t24}</td>
                                <td className="border-r border-slate-200 p-3">{tot_d25}</td><td className="border-r border-slate-200 p-3">{tot_p25}</td><td className="p-3 text-ncp-primary">{tot_t25}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PolStateView;
