import React, { useState } from 'react';
import { Database, GenericRecord } from '../types';

interface LogBookViewProps {
    db: Database;
    onAdd: () => void;
}

const LogBookView: React.FC<LogBookViewProps> = ({ db, onAdd }) => {
    const [search, setSearch] = useState("");
    const [vehicle, setVehicle] = useState<GenericRecord | null>(null);

    const handleGenerate = () => {
        const found = db.vehicles.find(v => 
            (v.reg_no as string).toLowerCase().includes(search.toLowerCase()) || 
            (v.model as string).toLowerCase().includes(search.toLowerCase())
        );
        if (!found) {
            alert("Vehicle not found!");
            setVehicle(null);
            return;
        }
        setVehicle(found || null);
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div id="view-log-book" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex flex-wrap items-end gap-4 mb-6 no-print">
                    <div className="flex-1">
                        <label className="block font-bold mb-1">Search Vehicle</label>
                        <div className="flex">
                            <span className="px-3 py-2 bg-white border border-r-0 border-gray-300 rounded-l text-gray-500"><i className="fas fa-car"></i></span>
                            <input 
                                type="text" 
                                className="w-full border border-gray-300 rounded-r px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ncp-primary bg-white" 
                                placeholder="Registration No or Model..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="w-full md:w-auto">
                        <button className="w-full bg-ncp-primary text-white font-medium py-2 px-6 rounded hover:bg-ncp-dark transition" onClick={handleGenerate}><i className="fas fa-search"></i> Generate View</button>
                    </div>
                    <div className="w-full md:w-auto text-right">
                        <button className="w-full px-4 py-2 border border-ncp-primary text-ncp-primary rounded hover:bg-blue-50 transition" onClick={onAdd}><i className="fas fa-plus"></i> Add Log Record</button>
                    </div>
                </div>

                {vehicle && (
                    <div id="logBookSheetContainer">
                        <div className="font-mono border border-black p-6 bg-white mt-5">
                            <div className="text-center border-b border-black mb-4 pb-2">
                                <h4 className="text-lg font-bold">Part - II</h4>
                                <h5 className="text-md">Vehicle No. {vehicle.reg_no} ({vehicle.make_type}) Model: {vehicle.model}</h5>
                                <h6 className="text-sm">Summary of Repairs / Modification</h6>
                            </div>

                            <table className="w-full border-collapse text-xs border border-black">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border border-black p-2" colSpan={2}>Workshop's Repairs</th>
                                        <th className="border border-black p-2" rowSpan={2}>Particulars of Repairs executed</th>
                                        <th className="border border-black p-2" rowSpan={2}>Cost of Repairs</th>
                                        <th className="border border-black p-2" rowSpan={2}>Total Cost</th>
                                        <th className="border border-black p-2" rowSpan={2}>Contingent Voucher No</th>
                                        <th className="border border-black p-2" rowSpan={2}>Signature of Officer Incharge</th>
                                    </tr>
                                    <tr className="bg-gray-100">
                                        <th className="border border-black p-2">Date In</th>
                                        <th className="border border-black p-2">Date Out</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {db.log_book.filter(l => l.vehicle === vehicle.reg_no).length === 0 ? (
                                        <tr><td colSpan={7} className="text-center p-3 border border-black">No repair logs found for this vehicle.</td></tr>
                                    ) : (
                                        db.log_book.filter(l => l.vehicle === vehicle.reg_no).map((log, i) => (
                                            <tr key={i}>
                                                <td className="border border-black p-2 text-center">{log.date}</td>
                                                <td className="border border-black p-2 text-center">{log.date}</td>
                                                <td className="border border-black p-2 font-bold">
                                                    {log.srv_no || ''}<br />
                                                    <span className="font-normal" dangerouslySetInnerHTML={{__html: (log.repairs as string || '').replace(/\n/g, "<br>")}}></span>
                                                </td>
                                                <td className="border border-black p-2 text-right align-bottom" dangerouslySetInnerHTML={{__html: (log.cost as string || '').replace(/\n/g, "<br>")}}></td>
                                                <td className="border border-black p-2 font-bold text-center align-bottom">{log.total_cost}</td>
                                                <td className="border border-black p-2 text-center">{log.voucher_no || ''}</td>
                                                <td className="border border-black p-2"></td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <div className="text-center mt-4">
                            <button className="bg-ncp-gold text-ncp-primary font-bold py-2 px-6 rounded hover:bg-yellow-400 no-print" onClick={handlePrint}><i className="fas fa-print"></i> Print Log Book</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LogBookView;