
import React, { useState, useMemo } from 'react';
import { Database, GenericRecord } from '../types';
import { SCHEMA } from '../constants';
import Modal from './Modal';

interface SchoolDutyViewProps {
    db: Database;
    onUpdate: (updatedDb: Database) => void;
}

const SchoolDutyView: React.FC<SchoolDutyViewProps> = ({ db, onUpdate }) => {
    const [activeTab, setActiveTab] = useState<'log' | 'employees'>('log');
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());
    
    // Modal State
    const [modalConfig, setModalConfig] = useState<{ open: boolean, type: 'duty' | 'employee', editIndex: number, initialData: GenericRecord }>({
        open: false, type: 'duty', editIndex: -1, initialData: {}
    });

    // --- Data Processing ---
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    // Filtered Duty Logs
    const filteredLogs = useMemo(() => {
        return (db.school_duty || []).map((r, i) => ({ ...r, originalIndex: i } as GenericRecord & { originalIndex: number }))
            .filter(r => {
                if (!r.date) return false;
                const d = new Date(r.date as string);
                return d.getMonth() === month && d.getFullYear() === year;
            });
    }, [db.school_duty, month, year]);

    // Summary Calculations
    const totalAmount = filteredLogs.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    const totalEmployees = (db.school_employees || []).length;
    const totalChildren = (db.school_employees || []).reduce((acc, r) => acc + (Number(r.children_count) || 0), 0);
    const ratePerChild = totalChildren > 0 ? (totalAmount / totalChildren) : 0;

    // --- CRUD Handlers ---

    const handleSave = (data: GenericRecord) => {
        if (modalConfig.type === 'duty') {
            const list = [...(db.school_duty || [])];
            
            // Calculate Fields
            const mIn = Number(data.mtr_in) || 0;
            const mOut = Number(data.mtr_out) || 0;
            const avg = Number(data.veh_avg) || 1;
            const price = Number(data.fuel_price) || 0;
            const ovt = Number(data.dvr_ovt) || 0;

            const kms = Math.max(0, mIn - mOut);
            const cons = kms / avg;
            const amt = (cons * price) + ovt;

            data.kms = kms;
            data.fuel_cons = parseFloat(cons.toFixed(2));
            data.amount = Math.round(amt);

            // Add Day derived from Date
            if (data.date) {
                const d = new Date(data.date as string);
                const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                data.day = days[d.getDay()];
            }

            if (modalConfig.editIndex >= 0) {
                // We need to map back to original index in the full DB array
                // But modalConfig.editIndex passed from the filtered list view is the ORIGINAL index if we passed it correctly
                // In render, I pass `row.originalIndex`.
                list[modalConfig.editIndex] = data;
            } else {
                list.push(data);
            }
            onUpdate({ ...db, school_duty: list });
        } else {
            const list = [...(db.school_employees || [])];
            if (modalConfig.editIndex >= 0) {
                list[modalConfig.editIndex] = data;
            } else {
                list.push(data);
            }
            onUpdate({ ...db, school_employees: list });
        }
        setModalConfig({ ...modalConfig, open: false });
    };

    const handleDelete = (index: number, type: 'duty' | 'employee') => {
        if (window.confirm("Are you sure?")) {
            if (type === 'duty') {
                const list = [...db.school_duty];
                list.splice(index, 1);
                onUpdate({ ...db, school_duty: list });
            } else {
                const list = [...db.school_employees];
                list.splice(index, 1);
                onUpdate({ ...db, school_employees: list });
            }
        }
    };

    const openModal = (type: 'duty' | 'employee', index: number = -1) => {
        setModalConfig({
            open: true,
            type,
            editIndex: index,
            initialData: index >= 0 ? (type === 'duty' ? db.school_duty[index] : db.school_employees[index]) : {}
        });
    };

    // --- Renderers ---

    const renderSummaryBill = () => {
        // Group employees by Organization
        const orgs = ["NCP", "KRL", "School Facility"];
        
        return (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mt-6">
                 <div className="text-center mb-6 border-b-2 border-black pb-2">
                    <h4 className="text-xl font-bold underline">Annex "A" - Private Use of Transport</h4>
                    <h5 className="text-lg">Bill Distribution - {monthNames[month]} {year}</h5>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded text-center border">
                        <h6 className="text-sm font-bold text-gray-500 uppercase">Total Bill Amount</h6>
                        <p className="text-2xl font-bold text-ncp-primary">Rs {totalAmount.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded text-center border">
                        <h6 className="text-sm font-bold text-gray-500 uppercase">Total Children</h6>
                        <p className="text-2xl font-bold text-ncp-primary">{totalChildren}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded text-center border border-blue-200">
                        <h6 className="text-sm font-bold text-blue-700 uppercase">Rate Per Child</h6>
                        <p className="text-2xl font-bold text-blue-900">Rs {Math.round(ratePerChild).toLocaleString()}</p>
                    </div>
                </div>

                {/* Employee Tables by Org */}
                {orgs.map(org => {
                    const emps = (db.school_employees || []).filter(e => e.org === org);
                    if (emps.length === 0) return null;

                    const orgTotalChildren = emps.reduce((acc, e) => acc + (Number(e.children_count) || 0), 0);
                    const orgTotalAmount = Math.round(orgTotalChildren * ratePerChild);

                    return (
                        <div key={org} className="mb-6">
                            <h5 className="font-bold text-lg mb-2 text-ncp-primary border-b border-gray-300 pb-1">{org} Employees</h5>
                            <table className="w-full text-sm border-collapse border border-black">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="border border-black p-1">Sr</th>
                                        <th className="border border-black p-1">PIN / P No</th>
                                        <th className="border border-black p-1 text-left">Name</th>
                                        <th className="border border-black p-1">Children</th>
                                        <th className="border border-black p-1 text-right">Amount (Rs)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {emps.map((e, i) => (
                                        <tr key={i}>
                                            <td className="border border-black p-1 text-center">{i + 1}</td>
                                            <td className="border border-black p-1 text-center">{e.pin}</td>
                                            <td className="border border-black p-1">{e.name} <span className="text-xs text-gray-500">({e.designation})</span></td>
                                            <td className="border border-black p-1 text-center">{e.children_count}</td>
                                            <td className="border border-black p-1 text-right">{Math.round((Number(e.children_count) || 0) * ratePerChild).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50 font-bold">
                                    <tr>
                                        <td colSpan={3} className="border border-black p-1 text-right">Total</td>
                                        <td className="border border-black p-1 text-center">{orgTotalChildren}</td>
                                        <td className="border border-black p-1 text-right">{orgTotalAmount.toLocaleString()}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    );
                })}

                <div className="text-right font-bold text-lg border-t-2 border-black pt-2">
                    Grand Total: Rs {totalAmount.toLocaleString()}
                </div>
            </div>
        );
    };

    return (
        <div id="view-school-duty" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                {/* Header Controls */}
                <div className="flex flex-wrap justify-between items-end mb-6 no-print gap-4">
                    <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                        <button 
                            className={`px-4 py-2 rounded-md transition ${activeTab === 'log' ? 'bg-white text-ncp-primary shadow font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => setActiveTab('log')}
                        >
                            Daily Log & Bill
                        </button>
                        <button 
                            className={`px-4 py-2 rounded-md transition ${activeTab === 'employees' ? 'bg-white text-ncp-primary shadow font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => setActiveTab('employees')}
                        >
                            Registered Employees
                        </button>
                    </div>

                    {activeTab === 'log' && (
                        <div className="flex items-center gap-2">
                             <select 
                                className="border border-gray-300 rounded px-3 py-2 bg-white"
                                value={month}
                                onChange={(e) => setMonth(parseInt(e.target.value))}
                            >
                                {monthNames.map((m, i) => <option key={i} value={i}>{m}</option>)}
                            </select>
                            <input 
                                type="number" 
                                className="border border-gray-300 rounded px-3 py-2 w-24 bg-white"
                                value={year}
                                onChange={(e) => setYear(parseInt(e.target.value))}
                            />
                        </div>
                    )}
                </div>

                {/* Content */}
                {activeTab === 'log' ? (
                    <>
                        <div className="flex justify-between items-center mb-4 border-b pb-2 no-print">
                            <h5 className="font-bold text-ncp-primary">Daily Trip Logs - {monthNames[month]} {year}</h5>
                            <button className="bg-ncp-primary text-white py-1 px-3 rounded hover:bg-ncp-dark text-sm" onClick={() => openModal('duty')}>
                                <i className="fas fa-plus me-1"></i> Add Trip
                            </button>
                        </div>

                        <div className="overflow-x-auto border border-black mb-8">
                            <table className="w-full text-xs text-center border-collapse">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="border border-black p-1">Sr</th>
                                        <th className="border border-black p-1">Date</th>
                                        <th className="border border-black p-1">Day</th>
                                        <th className="border border-black p-1">Reg No</th>
                                        <th className="border border-black p-1">Mtr Out</th>
                                        <th className="border border-black p-1">Mtr In</th>
                                        <th className="border border-black p-1">KMs</th>
                                        <th className="border border-black p-1">Avg</th>
                                        <th className="border border-black p-1">Fuel Cons</th>
                                        <th className="border border-black p-1">Price</th>
                                        <th className="border border-black p-1">Dvr Ovt</th>
                                        <th className="border border-black p-1">Amount</th>
                                        <th className="border border-black p-1 no-print">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLogs.length === 0 ? (
                                        <tr><td colSpan={13} className="p-4 text-gray-500 italic">No trips recorded for this month.</td></tr>
                                    ) : (
                                        filteredLogs.map((r, i) => (
                                            <tr key={i} className="hover:bg-yellow-50">
                                                <td className="border border-black p-1">{i + 1}</td>
                                                <td className="border border-black p-1">{r.date}</td>
                                                <td className="border border-black p-1">{r.day}</td>
                                                <td className="border border-black p-1 font-bold">{r.reg}</td>
                                                <td className="border border-black p-1">{r.mtr_out}</td>
                                                <td className="border border-black p-1">{r.mtr_in}</td>
                                                <td className="border border-black p-1 font-bold">{r.kms}</td>
                                                <td className="border border-black p-1">{r.veh_avg}</td>
                                                <td className="border border-black p-1">{r.fuel_cons}</td>
                                                <td className="border border-black p-1">{r.fuel_price}</td>
                                                <td className="border border-black p-1">{r.dvr_ovt}</td>
                                                <td className="border border-black p-1 font-bold bg-green-50">{Number(r.amount).toLocaleString()}</td>
                                                <td className="border border-black p-1 no-print">
                                                    <button className="text-blue-600 mr-2" onClick={() => openModal('duty', r.originalIndex)}><i className="fas fa-edit"></i></button>
                                                    <button className="text-red-600" onClick={() => handleDelete(r.originalIndex, 'duty')}><i className="fas fa-trash"></i></button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                                <tfoot className="bg-gray-200 font-bold">
                                    <tr>
                                        <td colSpan={11} className="border border-black p-1 text-right">Total Amount</td>
                                        <td className="border border-black p-1 text-center text-ncp-primary">{totalAmount.toLocaleString()}</td>
                                        <td className="border border-black p-1 no-print"></td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        {/* Bill Generation */}
                        {renderSummaryBill()}

                        <div className="text-center mt-6 no-print">
                            <button className="bg-ncp-gold text-ncp-primary font-bold py-2 px-6 rounded hover:bg-yellow-400" onClick={() => window.print()}>
                                <i className="fas fa-print me-2"></i> Print Bill Report
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="flex justify-between items-center mb-4 border-b pb-2">
                            <h5 className="font-bold text-ncp-primary">Registered Employees for School Bus</h5>
                            <button className="bg-ncp-primary text-white py-1 px-3 rounded hover:bg-ncp-dark text-sm" onClick={() => openModal('employee')}>
                                <i className="fas fa-plus me-1"></i> Add Employee
                            </button>
                        </div>
                        <div className="overflow-x-auto border border-gray-200 rounded">
                            <table className="w-full text-sm text-left border-collapse">
                                <thead className="bg-gray-50 uppercase text-xs font-bold text-gray-600">
                                    <tr>
                                        <th className="p-3 border-b">Sr</th>
                                        <th className="p-3 border-b">PIN / Emp No</th>
                                        <th className="p-3 border-b">Name</th>
                                        <th className="p-3 border-b">Designation</th>
                                        <th className="p-3 border-b">Organization</th>
                                        <th className="p-3 border-b text-center">Children</th>
                                        <th className="p-3 border-b text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(db.school_employees || []).length === 0 ? (
                                        <tr><td colSpan={7} className="p-6 text-center text-gray-500">No employees registered.</td></tr>
                                    ) : (
                                        db.school_employees.map((e, i) => (
                                            <tr key={i} className="hover:bg-gray-50 border-b">
                                                <td className="p-3">{i + 1}</td>
                                                <td className="p-3 font-mono text-ncp-primary font-bold">{e.pin}</td>
                                                <td className="p-3">{e.name}</td>
                                                <td className="p-3 text-gray-500">{e.designation}</td>
                                                <td className="p-3"><span className={`px-2 py-1 rounded text-xs ${e.org === 'NCP' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{e.org}</span></td>
                                                <td className="p-3 text-center font-bold">{e.children_count}</td>
                                                <td className="p-3 text-center">
                                                    <button className="text-blue-600 mr-3" onClick={() => openModal('employee', i)}><i className="fas fa-edit"></i></button>
                                                    <button className="text-red-600" onClick={() => handleDelete(i, 'employee')}><i className="fas fa-trash"></i></button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>

            {/* Modal */}
            <Modal 
                isOpen={modalConfig.open}
                onClose={() => setModalConfig({ ...modalConfig, open: false })}
                title={modalConfig.type === 'duty' ? (modalConfig.editIndex >= 0 ? "Edit Trip" : "Add Trip Log") : (modalConfig.editIndex >= 0 ? "Edit Employee" : "Register Employee")}
                fields={modalConfig.type === 'duty' ? SCHEMA.school_duty.fields.filter(f => !['kms', 'fuel_cons', 'amount'].includes(f.name)) : SCHEMA.school_employees.fields}
                initialData={modalConfig.initialData}
                onSave={handleSave}
            />
        </div>
    );
};

export default SchoolDutyView;
