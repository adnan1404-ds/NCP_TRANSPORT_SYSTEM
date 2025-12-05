
import React from 'react';
import { Database, GenericRecord } from '../types';

interface PolPricesViewProps {
    db: Database;
    onAdd: () => void;
    onEdit: (index: number) => void;
    onDelete: (index: number) => void;
}

const PolPricesView: React.FC<PolPricesViewProps> = ({ db, onAdd, onEdit, onDelete }) => {
    // Sort data by date (Ascending)
    const sortedData = [...(db.pol_prices || [])]
        .map((r, i) => ({...r, originalIndex: i} as GenericRecord & { originalIndex: number }))
        .sort((a, b) => new Date(a.date as string).getTime() - new Date(b.date as string).getTime());

    // Determine fiscal year range for header based on data, or default
    const currentYear = new Date().getFullYear();
    const rangeText = `from 1 Jul ${currentYear} to Jun ${currentYear + 1}`;

    return (
        <div id="view-pol-prices" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6 no-print">
                    <h5 className="text-xl font-bold text-ncp-primary">POL Prices Management</h5>
                    <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition" onClick={onAdd}>
                        <i className="fas fa-plus me-2"></i> Add New Price
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-black text-sm text-center">
                        <thead>
                            {/* Header Row 1 */}
                            <tr>
                                <th className="border border-black p-2 bg-white border-r-2 border-b-2"></th>
                                <th className="border border-black p-2 font-bold text-lg bg-gray-50 border-r-2 border-b-2" colSpan={2}>POL Price</th>
                                <th className="border border-black p-2 bg-white w-4 border-r-2 border-b-2"></th>
                                <th className="border border-black p-2 font-bold text-lg bg-gray-50 border-r-2 border-b-2" colSpan={2}>Pvt Use Rate</th>
                                <th className="border border-black p-2 bg-white no-print"></th>
                            </tr>
                            {/* Header Row 2 */}
                            <tr>
                                <th className="border border-black p-2 bg-white border-r-2 border-b-2"></th>
                                <th className="border border-black p-2 bg-gray-50 border-r-2 border-b-2 font-bold" colSpan={2}>{rangeText}</th>
                                <th className="border border-black p-2 bg-white border-r-2 border-b-2"></th>
                                <th className="border border-black p-2 bg-gray-50 border-r-2 border-b-2 font-bold" colSpan={2}>50% of Fuel Price</th>
                                <th className="border border-black p-2 bg-white no-print"></th>
                            </tr>
                            {/* Header Row 3 */}
                            <tr className="bg-ncp-primary text-white">
                                <th className="border border-black p-2 min-w-[120px] font-bold border-r-2">Date</th>
                                <th className="border border-black p-2 min-w-[100px] font-bold">Petrol</th>
                                <th className="border border-black p-2 min-w-[100px] font-bold border-r-2">Diesel</th>
                                <th className="border border-black p-2 bg-white border-y-0 border-r-2"></th>
                                <th className="border border-black p-2 min-w-[100px] font-bold">Petrol</th>
                                <th className="border border-black p-2 min-w-[100px] font-bold border-r-2">Diesel</th>
                                <th className="border border-black p-2 no-print font-bold bg-ncp-primary text-white">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedData.length === 0 ? (
                                <tr><td colSpan={7} className="p-8 text-gray-500 border border-black">No price records found. Click "Add New Price" to start.</td></tr>
                            ) : sortedData.map((row, i) => {
                                const petrol = Number(row.petrol || 0);
                                const diesel = Number(row.diesel || 0);
                                const pvtPetrol = petrol * 0.5;
                                const pvtDiesel = diesel * 0.5;
                                
                                const dateObj = new Date(row.date as string);
                                const dateStr = isNaN(dateObj.getTime()) ? (row.date as string) : dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

                                return (
                                    <tr key={i} className="hover:bg-yellow-50">
                                        <td className="border border-black p-2 font-bold border-r-2">{dateStr}</td>
                                        <td className="border border-black p-2">{petrol.toFixed(2)}</td>
                                        <td className="border border-black p-2 border-r-2">{diesel.toFixed(2)}</td>
                                        <td className="border-x-2 border-black p-2 bg-gray-100"></td>
                                        <td className="border border-black p-2 font-bold text-ncp-primary">{pvtPetrol.toFixed(2)}</td>
                                        <td className="border border-black p-2 font-bold text-ncp-primary border-r-2">{pvtDiesel.toFixed(2)}</td>
                                        <td className="border border-black p-2 no-print">
                                            <button className="text-blue-600 mr-3" onClick={() => onEdit(row.originalIndex)}><i className="fas fa-edit"></i></button>
                                            <button className="text-red-600" onClick={() => onDelete(row.originalIndex)}><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 text-center no-print">
                    <button className="bg-ncp-gold text-ncp-primary font-bold py-2 px-6 rounded hover:bg-yellow-400" onClick={() => window.print()}>
                        <i className="fas fa-print me-2"></i> Print Price List
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PolPricesView;
