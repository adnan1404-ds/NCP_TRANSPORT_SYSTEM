
import React, { useState } from 'react';
import { Database, GenericRecord } from '../types';

interface JobOrdersViewProps {
    db: Database;
    onAdd: () => void;
    onEdit: (index: number) => void;
    onDelete: (index: number) => void;
}

const JobOrdersView: React.FC<JobOrdersViewProps> = ({ db, onAdd, onEdit, onDelete }) => {
    const [filter, setFilter] = useState("");

    const data = (db.job_orders || []).map((r, i) => ({ ...r, originalIndex: i } as GenericRecord & { originalIndex: number }));
    
    const filteredData = data.filter(row => {
        return Object.values(row).some(val => 
            String(val).toLowerCase().includes(filter.toLowerCase())
        );
    });

    return (
        <div id="view-job-orders" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h5 className="text-xl font-bold text-ncp-primary">Job Order (FY 2025-26)</h5>
                    <div className="flex gap-2">
                        <div className="flex">
                            <span className="px-3 py-2 bg-white border border-r-0 border-gray-300 rounded-l text-gray-500"><i className="fas fa-search"></i></span>
                            <input 
                                type="text" 
                                className="border border-gray-300 rounded-r px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ncp-primary bg-white" 
                                placeholder="Search..."
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                            />
                        </div>
                        <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition" onClick={onAdd}>
                            <i className="fas fa-plus me-2"></i> Add Job Order
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse border border-gray-200">
                        <thead className="bg-gray-50 text-xs uppercase font-bold text-gray-700">
                            <tr>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">JO #</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Date</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Day</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Make & Type</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Registration Number</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Veh is used for</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Driver name & NCP #</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center min-w-[200px]">Fault Description</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Panel Workshop</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Bill Amount</th>
                                <th colSpan={2} className="border border-gray-300 p-2 text-center bg-blue-50">KMS / Mileage</th>
                                <th rowSpan={2} className="border border-gray-300 p-2 text-center">Actions</th>
                            </tr>
                            <tr>
                                <th className="border border-gray-300 p-2 text-center bg-blue-50">Previous</th>
                                <th className="border border-gray-300 p-2 text-center bg-blue-50">Present</th>
                            </tr>
                        </thead>
                        <tbody>
                             {filteredData.length === 0 ? (
                                <tr><td colSpan={13} className="p-8 text-center text-gray-500">No job orders found.</td></tr>
                            ) : (
                                filteredData.map((row, i) => (
                                    <tr key={i} className="hover:bg-yellow-50">
                                        <td className="border border-gray-300 p-2 text-center font-bold text-ncp-primary">{row.jo_number}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.date}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.day}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.make_type}</td>
                                        <td className="border border-gray-300 p-2 text-center font-bold">{row.reg_no}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.usage_type}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.driver_info}</td>
                                        <td className="border border-gray-300 p-2 text-left">{row.fault_desc}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.workshop}</td>
                                        <td className="border border-gray-300 p-2 text-right">{row.bill_amount ? Number(row.bill_amount).toLocaleString() : '-'}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.kms_prev}</td>
                                        <td className="border border-gray-300 p-2 text-center">{row.kms_pres}</td>
                                        <td className="border border-gray-300 p-2 text-center">
                                            <button className="text-blue-600 mr-2" onClick={() => onEdit(row.originalIndex)}><i className="fas fa-edit"></i></button>
                                            <button className="text-red-600" onClick={() => onDelete(row.originalIndex)}><i className="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default JobOrdersView;
