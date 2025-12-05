import React, { useState } from 'react';
import { Database, GenericRecord } from '../types';

interface OvertimeViewProps {
    db: Database;
    onAdd: () => void;
}

const OvertimeView: React.FC<OvertimeViewProps> = ({ db, onAdd }) => {
    const [search, setSearch] = useState("");
    const [month, setMonth] = useState(new Date().getMonth());
    const [year, setYear] = useState(new Date().getFullYear());
    const [generatedDriver, setGeneratedDriver] = useState<GenericRecord | null>(null);

    const handleGenerate = () => {
        const driver = db.drivers.find(d => 
            (d.name as string).toLowerCase().includes(search.toLowerCase()) || 
            (d.emp_nmbr as string).toLowerCase().includes(search.toLowerCase())
        );
        if (!driver) {
            alert("Driver not found!");
            setGeneratedDriver(null);
            return;
        }
        setGeneratedDriver(driver || null);
    };

    const handlePrint = () => {
        window.print();
    };

    const renderRows = () => {
        if (!generatedDriver) return null;
        const rows = [];
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        let totalHrs = 0;
        let totalAmt = 0;

        for (let i = 1; i <= daysInMonth; i++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
            const otRec = db.overtime.find(r => r.date === dateStr && r.driver === generatedDriver.name);
            const attRec = db.attendance.find(r => r.date === dateStr && r.driver === generatedDriver.name);
            const dateObj = new Date(year, month, i);
            const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            let hrs = 0, rate = 0, amt = 0, duty = '', veh = '', tFrom = '', tTo = '';

            if (otRec) {
                hrs = Number(otRec.hours) || 0;
                rate = Number(otRec.rate) || 0;
                duty = (otRec.duty as string) || '';
                veh = (otRec.vehicle as string) || '';
                tFrom = (otRec.time_from as string) || '';
                tTo = (otRec.time_to as string) || '';
            } else if (attRec && Number(attRec.ot_hours) > 0) {
                hrs = Number(attRec.ot_hours);
                const isWeekend = (dateObj.getDay() === 0 || dateObj.getDay() === 6);
                rate = isWeekend ? 100 : 80;
            }

            if (hrs > 0) {
                amt = hrs * rate;
                totalHrs += hrs;
                totalAmt += amt;
            }

            rows.push(
                <tr key={i}>
                    <td className="border border-black p-1 text-center">{i}-{monthNames[month].substring(0, 3)}-{year}</td>
                    <td className="border border-black p-1 text-center">{daysOfWeek[dateObj.getDay()]}</td>
                    <td className="border border-black p-1 text-center">{veh}</td>
                    <td className="border border-black p-1 text-center">{duty}</td>
                    <td className="border border-black p-1 text-center">{tFrom}</td>
                    <td className="border border-black p-1 text-center">{tTo}</td>
                    <td className="border border-black p-1 text-center">{hrs}</td>
                    <td className="border border-black p-1 text-center">{rate}</td>
                    <td className="border border-black p-1 text-right">{amt.toFixed(2)}</td>
                </tr>
            );
        }
        return { rows, totalHrs, totalAmt };
    };

    const data = renderRows();

    return (
        <div id="view-overtime" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6 items-end no-print">
                    <div className="md:col-span-4">
                        <label className="block font-bold mb-1">Search Driver</label>
                        <div className="flex">
                            <span className="px-3 py-2 bg-white border border-r-0 border-gray-300 rounded-l text-gray-500"><i className="fas fa-search"></i></span>
                            <input
                                type="text"
                                className="w-full border border-gray-300 rounded-r px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ncp-primary bg-white"
                                placeholder="Name or Employee ID..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="md:col-span-3">
                        <label className="block font-bold mb-1">Select Month</label>
                        <select className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ncp-primary bg-white" value={month} onChange={e => setMonth(parseInt(e.target.value))}>
                            {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m, i) => (
                                <option key={i} value={i}>{m}</option>
                            ))}
                        </select>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block font-bold mb-1">Year</label>
                        <input type="number" className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ncp-primary bg-white" value={year} onChange={e => setYear(parseInt(e.target.value))} />
                    </div>
                    <div className="md:col-span-3">
                        <button className="w-full bg-ncp-primary text-white font-medium py-2 px-4 rounded hover:bg-ncp-dark transition" onClick={handleGenerate}><i className="fas fa-file-invoice"></i> Generate Claim</button>
                    </div>
                </div>

                <div className="text-right mb-4 no-print">
                    <button className="px-3 py-1.5 border border-ncp-primary text-ncp-primary rounded hover:bg-blue-50 text-sm transition" onClick={onAdd}><i className="fas fa-plus"></i> Add New OT Record</button>
                </div>

                {generatedDriver && data && (
                    <div id="otSheetContainer">
                        <div className="font-mono border border-black p-6 bg-white mt-5">
                            <div className="text-center mb-5 border-b-2 border-black pb-2">
                                <h4 className="text-xl font-bold">NATIONAL CENTER FOR PHYSICS</h4>
                                <h5 className="text-lg">Monthly Overtime Claim</h5>
                            </div>

                            <div className="grid grid-cols-2 gap-2 mb-5 text-sm">
                                <div><strong>Employee No:</strong> <span>{generatedDriver.emp_nmbr}</span></div>
                                <div><strong>Account #:</strong> <span>{generatedDriver.account_nmbr}</span></div>
                                <div><strong>Name:</strong> <span>{generatedDriver.name}</span></div>
                                <div><strong>Month:</strong> <span>{["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][month]} {year}</span></div>
                                <div><strong>Designation:</strong> <span>{generatedDriver.designation}</span></div>
                                <div><strong>Nature:</strong> Shift Vehicle Duty</div>
                            </div>

                            <table className="w-full border-collapse text-xs border border-black">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="border border-black p-1" rowSpan={2}>Date</th>
                                        <th className="border border-black p-1" rowSpan={2}>Day</th>
                                        <th className="border border-black p-1" rowSpan={2}>V.Reg #</th>
                                        <th className="border border-black p-1" rowSpan={2}>Duty</th>
                                        <th className="border border-black p-1" colSpan={2}>Duty Time</th>
                                        <th className="border border-black p-1" rowSpan={2}>Total Hrs</th>
                                        <th className="border border-black p-1" rowSpan={2}>Rate</th>
                                        <th className="border border-black p-1" rowSpan={2}>Amount</th>
                                    </tr>
                                    <tr className="bg-gray-100">
                                        <th className="border border-black p-1">From</th>
                                        <th className="border border-black p-1">To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.rows}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan={6} className="border border-black p-1 text-right font-bold">Total</td>
                                        <td className="border border-black p-1 font-bold">{data.totalHrs}</td>
                                        <td className="border border-black p-1"></td>
                                        <td className="border border-black p-1 font-bold">{data.totalAmt.toFixed(2)}</td>
                                    </tr>
                                </tfoot>
                            </table>

                            <div className="mt-8 text-xs leading-5">
                                <p>I have not claimed / shall not claim TA/DA for above mentioned time period.<br />
                                    Overtime is earned by employee for working beyond working hours.<br />
                                    The period for which overtime is claimed has been with the initial record and found correct.</p>
                            </div>

                            <div className="mt-10 flex justify-between pt-10">
                                <div className="border-t border-black w-48 text-center pt-1 text-xs">Driver Signature</div>
                                <div className="border-t border-black w-48 text-center pt-1 text-xs">Prepared By</div>
                                <div className="border-t border-black w-48 text-center pt-1 text-xs">Checked By (Transport Mgr)</div>
                                <div className="border-t border-black w-48 text-center pt-1 text-xs">Counter Signature</div>
                            </div>
                        </div>
                        <div className="text-center mt-4">
                            <button className="bg-ncp-gold text-ncp-primary font-bold py-2 px-6 rounded hover:bg-yellow-400 no-print" onClick={handlePrint}><i className="fas fa-print"></i> Print Sheet</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OvertimeView;