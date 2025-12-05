
import React, { useMemo } from 'react';
import { Database, GenericRecord } from '../types';
import * as XLSX from 'xlsx';

interface PolReportViewProps {
    db: Database;
    onAdd: () => void;
    onEdit: (index: number) => void;
}

const PolReportView: React.FC<PolReportViewProps> = ({ db, onAdd, onEdit }) => {
    const months = ["July", "August", "September", "October", "November", "December", "January", "February", "March", "April", "May", "June"];
    
    // Calculations helpers
    const val = (r: GenericRecord | undefined, key: string) => Number(r?.[key] || 0);

    // Calculate Column Totals
    const totals = useMemo(() => {
        let t = {
            qty: 0,
            exp: 0,
            pso: 0,
            totalAmt: 0
        };

        db.pol_report.forEach(r => {
            const qty = val(r, 'ent_petrol_qty') + val(r, 'shift_diesel_qty') + val(r, 'gen_petrol_qty') + val(r, 'gen_diesel_qty');
            const exp = val(r, 'ent_petrol_exp') + val(r, 'shift_diesel_exp') + val(r, 'gen_petrol_exp') + val(r, 'gen_diesel_exp');
            const pso = val(r, 'ent_petrol_pso') + val(r, 'shift_diesel_pso') + val(r, 'gen_petrol_pso') + val(r, 'gen_diesel_pso');
            
            t.qty += qty;
            t.exp += exp;
            t.pso += pso;
            t.totalAmt += (exp + pso);
        });
        return t;
    }, [db.pol_report]);

    // Calculate Deductions
    const deductions = useMemo(() => {
        const schoolQty = db.school_duty.reduce((sum, r) => sum + (Number(r.fuel_cons) || 0), 0);
        const schoolAmt = db.school_duty.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        
        const pvtQty = db.private_use.reduce((sum, r) => sum + (Number(r.fuel_cons) || 0), 0);
        const pvtAmt = db.private_use.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

        return {
            school: { qty: schoolQty, amt: schoolAmt },
            private: { qty: pvtQty, amt: pvtAmt }
        };
    }, [db.school_duty, db.private_use]);

    const netAmount = totals.totalAmt - deductions.school.amt - deductions.private.amt;

    const handleExportExcel = () => {
        const wb = XLSX.utils.book_new();
        const data: any[] = [];

        // Headers
        data.push(["Sr", "Month", "Nature of Vehs", "Fuel", "Cons of Fuel (Ltrs)", "Expens of Fuel (Rs)", "Total (Rs)", "PSO Charges (Rs)", "Total (Rs)", "Total Amount (Rs)"]);

        months.forEach((m, i) => {
            const r = db.pol_report.find(rec => rec.month === m);
            
            // Row 1: Entitled Petrol
            data.push([
                i + 1, m, "Ent & SOI Vehs", "Petrol",
                val(r, 'ent_petrol_qty'), val(r, 'ent_petrol_exp'), val(r, 'ent_petrol_exp'),
                val(r, 'ent_petrol_pso'), val(r, 'ent_petrol_pso'),
                val(r, 'ent_petrol_exp') + val(r, 'ent_petrol_pso')
            ]);
            // Row 2: Shift Diesel
            data.push([
                "", "", "Shift Vehs", "Diesel",
                val(r, 'shift_diesel_qty'), val(r, 'shift_diesel_exp'), val(r, 'shift_diesel_exp'),
                val(r, 'shift_diesel_pso'), val(r, 'shift_diesel_pso'),
                val(r, 'shift_diesel_exp') + val(r, 'shift_diesel_pso')
            ]);
            // Row 3: Gen Petrol
            data.push([
                "", "", "Gen Vehs", "Petrol",
                val(r, 'gen_petrol_qty'), val(r, 'gen_petrol_exp'), val(r, 'gen_petrol_exp'),
                val(r, 'gen_petrol_pso'), val(r, 'gen_petrol_pso'),
                val(r, 'gen_petrol_exp') + val(r, 'gen_petrol_pso')
            ]);
            // Row 4: Gen Diesel
            data.push([
                "", "", "", "Diesel",
                val(r, 'gen_diesel_qty'), val(r, 'gen_diesel_exp'), val(r, 'gen_diesel_exp'),
                val(r, 'gen_diesel_pso'), val(r, 'gen_diesel_pso'),
                val(r, 'gen_diesel_exp') + val(r, 'gen_diesel_pso')
            ]);
        });

        // Footer
        data.push(["", "", "", "Total (Ltrs)", totals.qty, totals.exp, totals.exp, totals.pso, totals.pso, totals.totalAmt]);
        data.push(["", "", "(Less) School Duty", "Jul 24-Jun 25", deductions.school.qty, "", "", "", "", deductions.school.amt]);
        data.push(["", "", "(Less) Private Duty", "Jul 24-Jun 25", deductions.private.qty, "", "", "", "", deductions.private.amt]);
        data.push(["", "", "", "", "", "", "", "", "Total Expenditure (Rs)", netAmount]);

        const ws = XLSX.utils.aoa_to_sheet(data);
        // Merges for Month and Sr
        const merges = [];
        for (let i = 0; i < months.length; i++) {
            const startRow = 1 + (i * 4); // 1 for header
            merges.push({ s: { r: startRow, c: 0 }, e: { r: startRow + 3, c: 0 } }); // Sr
            merges.push({ s: { r: startRow, c: 1 }, e: { r: startRow + 3, c: 1 } }); // Month
        }
        ws['!merges'] = merges;

        XLSX.utils.book_append_sheet(wb, ws, "POL_Report");
        XLSX.writeFile(wb, "POL_Report.xlsx");
    };

    return (
        <div id="view-pol-report" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col">
                <div className="flex justify-between items-center mb-6 no-print">
                    <h5 className="text-xl font-bold text-ncp-primary">POL Expenditure Report (FY 2025-26)</h5>
                    <div className="flex gap-2">
                        <button className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition shadow-sm text-sm" onClick={handleExportExcel}>
                            <i className="fas fa-file-excel me-2"></i> Export Excel
                        </button>
                        <button className="bg-ncp-primary text-white py-2 px-4 rounded-lg hover:bg-ncp-dark transition shadow-sm font-medium text-sm" onClick={onAdd}>
                            <i className="fas fa-plus me-2"></i> Add Month Data
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto border border-gray-300 rounded-sm">
                    <table className="w-full border-collapse text-xs text-center border border-black min-w-[1000px]">
                        <thead>
                            <tr className="bg-white">
                                <th className="border border-black p-3 text-lg font-bold" colSpan={10}>POL Expenditure (Rs)<br /><span className="text-sm font-normal">NCP Fleet</span></th>
                            </tr>
                            <tr className="bg-white">
                                <th className="border border-black p-2 font-bold" colSpan={10}>FY-2025-26</th>
                            </tr>
                            <tr className="bg-white">
                                <th className="border border-black p-2 font-bold align-middle" rowSpan={2}>Sr</th>
                                <th className="border border-black p-2 font-bold align-middle" rowSpan={2}>Month</th>
                                <th className="border border-black p-2 font-bold align-middle" rowSpan={2}>Nature of Vehs</th>
                                <th className="border border-black p-2 font-bold align-middle" rowSpan={2}>Fuel</th>
                                <th className="border border-black p-2 font-bold">Cons of Fuel</th>
                                <th className="border border-black p-2 font-bold">Expens of Fuel</th>
                                <th className="border border-black p-2 font-bold align-middle bg-gray-50">Total</th>
                                <th className="border border-black p-2 font-bold">PSO Charges</th>
                                <th className="border border-black p-2 font-bold align-middle bg-gray-50">Total</th>
                                <th className="border border-black p-2 font-bold align-middle bg-blue-50">Total Amount</th>
                            </tr>
                            <tr className="bg-white text-[10px]">
                                <th className="border border-black p-1">(Ltrs/Qty)</th>
                                <th className="border border-black p-1">(Rs)</th>
                                <th className="border border-black p-1 bg-gray-50">(Rs)</th>
                                <th className="border border-black p-1">(Rs)</th>
                                <th className="border border-black p-1 bg-gray-50">(Rs)</th>
                                <th className="border border-black p-1 bg-blue-50">(Rs)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {months.map((m, i) => {
                                const recordIndex = db.pol_report.findIndex(r => r.month === m);
                                const r = db.pol_report[recordIndex];
                                
                                const entQty = val(r, 'ent_petrol_qty');
                                const entExp = val(r, 'ent_petrol_exp');
                                const entPso = val(r, 'ent_petrol_pso');
                                const entTotal = entExp + entPso;

                                const shiftQty = val(r, 'shift_diesel_qty');
                                const shiftExp = val(r, 'shift_diesel_exp');
                                const shiftPso = val(r, 'shift_diesel_pso');
                                const shiftTotal = shiftExp + shiftPso;

                                const genPetrolQty = val(r, 'gen_petrol_qty');
                                const genPetrolExp = val(r, 'gen_petrol_exp');
                                const genPetrolPso = val(r, 'gen_petrol_pso');
                                const genPetrolTotal = genPetrolExp + genPetrolPso;

                                const genDieselQty = val(r, 'gen_diesel_qty');
                                const genDieselExp = val(r, 'gen_diesel_exp');
                                const genDieselPso = val(r, 'gen_diesel_pso');
                                const genDieselTotal = genDieselExp + genDieselPso;

                                const monthTotal = entTotal + shiftTotal + genPetrolTotal + genDieselTotal;

                                return (
                                    <React.Fragment key={m}>
                                        <tr className="hover:bg-slate-50 cursor-pointer" onClick={() => recordIndex >= 0 ? onEdit(recordIndex) : onAdd()}>
                                            <td className="border border-black p-1 font-bold bg-white" rowSpan={4}>{i + 1}</td>
                                            <td className="border border-black p-1 font-bold bg-white" rowSpan={4}>{m}</td>
                                            <td className="border border-black p-1 text-left bg-green-200">Ent & SOI Vehs</td>
                                            <td className="border border-black p-1 bg-green-200">Petrol</td>
                                            <td className="border border-black p-1 bg-white">{entQty > 0 ? entQty : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{entExp > 0 ? entExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{entExp > 0 ? entExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{entPso > 0 ? entPso.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{entPso > 0 ? entPso.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 font-bold bg-blue-50" rowSpan={4}>{monthTotal > 0 ? monthTotal.toLocaleString() : '-'}</td>
                                        </tr>
                                        <tr className="hover:bg-slate-50 cursor-pointer" onClick={() => recordIndex >= 0 ? onEdit(recordIndex) : onAdd()}>
                                            <td className="border border-black p-1 text-left bg-orange-200">Shift Vehs</td>
                                            <td className="border border-black p-1 bg-orange-200">Diesel</td>
                                            <td className="border border-black p-1 bg-white">{shiftQty > 0 ? shiftQty : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{shiftExp > 0 ? shiftExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{shiftExp > 0 ? shiftExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{shiftPso > 0 ? shiftPso.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{shiftPso > 0 ? shiftPso.toLocaleString() : '-'}</td>
                                        </tr>
                                        <tr className="hover:bg-slate-50 cursor-pointer" onClick={() => recordIndex >= 0 ? onEdit(recordIndex) : onAdd()}>
                                            <td className="border border-black p-1 text-left bg-orange-200" rowSpan={2}>Gen Vehs</td>
                                            <td className="border border-black p-1 bg-green-200">Petrol</td>
                                            <td className="border border-black p-1 bg-white">{genPetrolQty > 0 ? genPetrolQty : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{genPetrolExp > 0 ? genPetrolExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{genPetrolExp > 0 ? genPetrolExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{genPetrolPso > 0 ? genPetrolPso.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{genPetrolPso > 0 ? genPetrolPso.toLocaleString() : '-'}</td>
                                        </tr>
                                        <tr className="hover:bg-slate-50 cursor-pointer" onClick={() => recordIndex >= 0 ? onEdit(recordIndex) : onAdd()}>
                                            <td className="border border-black p-1 bg-orange-200">Diesel</td>
                                            <td className="border border-black p-1 bg-white">{genDieselQty > 0 ? genDieselQty : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{genDieselExp > 0 ? genDieselExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{genDieselExp > 0 ? genDieselExp.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white">{genDieselPso > 0 ? genDieselPso.toLocaleString() : '-'}</td>
                                            <td className="border border-black p-1 bg-white font-bold">{genDieselPso > 0 ? genDieselPso.toLocaleString() : '-'}</td>
                                        </tr>
                                    </React.Fragment>
                                );
                            })}
                        </tbody>
                        <tfoot className="border-t-2 border-black">
                            <tr className="bg-white">
                                <td colSpan={4} className="border border-black p-2 font-bold text-right">Total (Ltrs)</td>
                                <td className="border border-black p-2 font-bold bg-white text-center">{totals.qty.toLocaleString()}</td>
                                <td className="border border-black p-2 font-bold bg-white text-center">{totals.exp.toLocaleString()}</td>
                                <td className="border border-black p-2 font-bold bg-white text-center">{totals.exp.toLocaleString()}</td>
                                <td className="border border-black p-2 font-bold bg-white text-center">{totals.pso.toLocaleString()}</td>
                                <td className="border border-black p-2 font-bold bg-white text-center">{totals.pso.toLocaleString()}</td>
                                <td className="border border-black p-2 font-bold bg-blue-50 text-right">{totals.totalAmt.toLocaleString()}</td>
                            </tr>
                            
                            {/* School Duty Deduction */}
                            <tr className="bg-white">
                                <td colSpan={2} className="border border-black p-2 font-bold text-center" rowSpan={2}>(Less) School Duty<br/>Jul 24-Jun 25</td>
                                <td className="border border-black p-2" colSpan={2}></td>
                                <td className="border border-black p-2 font-bold text-center bg-gray-50">{deductions.school.qty > 0 ? deductions.school.qty.toLocaleString() : '-'}</td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 font-bold text-right text-red-600 bg-white" rowSpan={2}>- {deductions.school.amt.toLocaleString()}</td>
                            </tr>
                            <tr className="bg-white">
                                <td className="border border-black p-2 text-right bg-blue-900 text-white font-bold" colSpan={2}>{deductions.school.amt.toLocaleString()}</td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                            </tr>

                            {/* Private Duty Deduction */}
                            <tr className="bg-white">
                                <td colSpan={2} className="border border-black p-2 font-bold text-center" rowSpan={2}>(Less) Private Duty<br/>Jul 24-Jun 25</td>
                                <td className="border border-black p-2" colSpan={2}></td>
                                <td className="border border-black p-2 font-bold text-center bg-gray-50">{deductions.private.qty > 0 ? deductions.private.qty.toLocaleString() : '-'}</td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 font-bold text-right text-red-600 bg-white" rowSpan={2}>- {deductions.private.amt.toLocaleString()}</td>
                            </tr>
                            <tr className="bg-white">
                                <td className="border border-black p-2 text-right bg-blue-900 text-white font-bold" colSpan={2}>{deductions.private.amt.toLocaleString()}</td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                                <td className="border border-black p-2 bg-white"></td>
                            </tr>

                            {/* Net Total */}
                            <tr className="bg-white">
                                <td colSpan={9} className="border border-black p-3 text-center text-xl font-bold uppercase">Total Expenditure (Rs)</td>
                                <td className="border border-black p-3 text-right text-xl font-extrabold text-ncp-primary bg-blue-50">{netAmount.toLocaleString()}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PolReportView;
