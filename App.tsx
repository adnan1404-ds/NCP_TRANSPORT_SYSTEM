
import React, { useState, useEffect, useCallback } from 'react';
import { SCHEMA, DEMO_DATA } from './constants';
import { Database, GenericRecord, DB_KEYS } from './types';
import DashboardView from './components/DashboardView';
import AttendanceView from './components/AttendanceView';
import OvertimeView from './components/OvertimeView';
import LogBookView from './components/LogBookView';
import PolStateView from './components/PolStateView';
import PolRsView from './components/PolRsView';
import PolExpRsView from './components/PolExpRsView';
import PolReportView from './components/PolReportView';
import PolMonthlyView from './components/PolMonthlyView';
import PolUtilizedView from './components/PolUtilizedView';
import RoutesView from './components/RoutesView';
import DailyReportsView from './components/DailyReportsView';
import SchoolDutyView from './components/SchoolDutyView';
import PolPricesView from './components/PolPricesView';
import GenericTable from './components/GenericTable';
import BudgetView from './components/BudgetView';
import JobOrdersView from './components/JobOrdersView';
import SpdReportingView from './components/SpdReportingView';
import PolSoiEntView from './components/PolSoiEntView';
import ReportingSummaryView from './components/ReportingSummaryView';
import ReportingSummaryDetailView from './components/ReportingSummaryDetailView';
import Modal from './components/Modal';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// API URL - Change this if your server IP is different
const API_URL = 'http://localhost:3001/api';
const LOCAL_STORAGE_KEY = 'ncp_transport_db';

function App() {
    const [db, setDb] = useState<Database>(DEMO_DATA);
    const [currentSection, setCurrentSection] = useState<string>('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [editIndex, setEditIndex] = useState(-1);
    const [currentDate, setCurrentDate] = useState("");
    const [serverStatus, setServerStatus] = useState<'online' | 'offline'>('offline');

    // Initialize DB
    useEffect(() => {
        const loadData = async () => {
            let loadedDb: Database = { ...DEMO_DATA };
            
            // 1. Try Loading from LocalStorage first (Fastest/Offline support)
            const localData = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (localData) {
                try {
                    const parsed = JSON.parse(localData);
                    loadedDb = { ...loadedDb, ...parsed };
                } catch (e) {
                    console.error("Local storage data corrupted, resetting.");
                }
            }

            // 2. Try Syncing with Server
            try {
                const res = await fetch(`${API_URL}/db`);
                if (res.ok) {
                    const serverData = await res.json();
                    // Server is authoritative
                    loadedDb = { ...loadedDb, ...serverData };
                    setServerStatus('online');
                    // Update local storage with fresh server data
                    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(loadedDb));
                } else {
                    setServerStatus('offline');
                }
            } catch (error) {
                console.log("Server unreachable, running in offline mode.");
                setServerStatus('offline');
            }

            // Ensure all schema keys exist
            const finalDb: any = { ...DEMO_DATA };
            DB_KEYS.forEach(key => {
                if (loadedDb[key]) {
                    finalDb[key] = loadedDb[key];
                }
            });
            
            setDb(finalDb);
        };

        loadData();
        setCurrentDate(new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    }, []);

    // Universal Save Function
    const persistData = useCallback(async (newDb: Database, sectionToSync?: string) => {
        // 1. Save to LocalStorage (Always works)
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newDb));

        // 2. Sync to Server (If online)
        try {
            if (sectionToSync) {
                // Optimized: Save only changed section
                await fetch(`${API_URL}/save/${sectionToSync}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newDb[sectionToSync])
                });
            } else {
                // Full Sync (rarely used)
                // For simplicity in this app, we mostly sync by section
            }
            setServerStatus('online');
        } catch (error) {
            setServerStatus('offline');
            console.warn("Could not sync to server. Data saved locally.");
        }
    }, []);

    // Wrapper for components updating state
    const handleUpdateDb = (newDb: Database) => {
        setDb(newDb);
        
        // Determine which section changed for API optimization
        // Dashboard modifies pol_prices, Routes view modifies multiple
        let section = currentSection;
        if (currentSection === 'dashboard') section = 'pol_prices';
        
        // For multi-section updates (like Routes), we might need to fire multiple calls
        // But 'persistData' logic here is simplified.
        if (currentSection === 'routes') {
             persistData(newDb, 'routes');
             persistData(newDb, 'route_passengers');
        } else {
             if (SCHEMA[section] || section === 'pol_prices') {
                 persistData(newDb, section);
             } else {
                 // Fallback save everything to local, skip server individual sync
                 persistData(newDb); 
             }
        }
    };

    const handleSaveRecord = (formData: GenericRecord) => {
        const updatedList = [...(db[currentSection] || [])];
        
        // Auto Serial Number Logic
        if (SCHEMA[currentSection]?.fields.some(f => f.name === 'sr')) {
            if (!formData.sr || formData.sr === '0' || formData.sr === 0) {
                 const maxSr = updatedList.reduce((max, item) => Math.max(max, Number(item.sr) || 0), 0);
                 formData.sr = maxSr + 1;
            }
        }

        // Auto calculations
        if (formData.hours && formData.rate) {
            formData.amount = Number(formData.hours) * Number(formData.rate);
        }

        if (currentSection === 'job_orders' && formData.date) {
            const d = new Date(formData.date as string);
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            if (!isNaN(d.getTime())) {
                formData.day = days[d.getDay()];
            }
        }

        if (currentSection === 'daily_reports') {
            const mOut = parseFloat(formData.meter_out as string) || 0;
            const mIn = parseFloat(formData.meter_in as string) || 0;
            const avg = parseFloat(formData.average as string) || 0;
            
            if (mIn > mOut) {
                const dist = mIn - mOut;
                formData.kms = dist;
                if (avg > 0) {
                    formData.liters = parseFloat((dist / avg).toFixed(2));
                }
            } else {
                formData.kms = 0;
                formData.liters = 0;
            }
        }
        
        if (editIndex === -1) updatedList.push(formData);
        else updatedList[editIndex] = formData;

        const newDb = { ...db, [currentSection]: updatedList };
        setDb(newDb);
        persistData(newDb, currentSection);
        setModalOpen(false);
    };

    const handleRowUpdate = (index: number, updatedRow: GenericRecord) => {
        const list = [...db[currentSection]];
        list[index] = updatedRow;
        const newDb = { ...db, [currentSection]: list };
        setDb(newDb);
        persistData(newDb, currentSection);
    };

    const handleDelete = (index: number) => {
        if (window.confirm('Are you sure you want to delete this record?')) {
            const updatedList = [...db[currentSection]];
            updatedList.splice(index, 1);
            const newDb = { ...db, [currentSection]: updatedList };
            setDb(newDb);
            persistData(newDb, currentSection);
        }
    };

    const openAddModal = () => {
        setEditIndex(-1);
        setModalOpen(true);
    };

    const openEditModal = (index: number) => {
        setEditIndex(index);
        setModalOpen(true);
    };

    const exportExcel = () => {
        if (!db[currentSection]) { alert("Export unavailable for this view."); return; }
        const ws = XLSX.utils.json_to_sheet(db[currentSection]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, currentSection);
        XLSX.writeFile(wb, `NCP_${currentSection}.xlsx`);
    };

    const exportPDF = () => {
        if (!db[currentSection]) { alert("Export unavailable for this view."); return; }
        
        const data = db[currentSection] || [];
        if (data.length === 0) { alert("No data to export."); return; }

        const doc = new jsPDF();
        
        let headers: string[] = [];
        let keys: string[] = [];

        if (SCHEMA[currentSection]) {
            keys = SCHEMA[currentSection].fields.map(f => f.name);
            headers = SCHEMA[currentSection].fields.map(f => f.label);
        } else {
            keys = Object.keys(data[0]);
            headers = keys.map(k => k.toUpperCase().replace(/_/g, ' '));
        }

        const body = data.map(row => keys.map(k => String(row[k] ?? '')));

        const title = SCHEMA[currentSection]?.title || currentSection.toUpperCase().replace(/_/g, ' ');
        doc.setFontSize(14);
        doc.text(title, 14, 15);
        doc.setFontSize(8);
        doc.text(`Generated on ${new Date().toLocaleDateString()}`, 14, 20);

        autoTable(doc, {
            head: [headers],
            body: body,
            startY: 25,
            styles: { fontSize: 7, cellPadding: 2 },
            headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            margin: { top: 25 }
        });

        doc.save(`NCP_${currentSection}.pdf`);
    };
    
    const backupData = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(db));
        const dlAnchorElem = document.createElement('a');
        dlAnchorElem.setAttribute("href", dataStr);
        dlAnchorElem.setAttribute("download", "ncp_transport_backup.json");
        document.body.appendChild(dlAnchorElem);
        dlAnchorElem.click();
        dlAnchorElem.remove();
    };

    const restoreData = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (evt) => {
            try {
                const loaded = JSON.parse(evt.target?.result as string);
                const finalDb = { ...db, ...loaded };
                setDb(finalDb);
                
                // Restore to local storage
                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(finalDb));

                // Attempt restore to server if online
                if (serverStatus === 'online') {
                    for (const key of DB_KEYS) {
                        if (loaded[key]) {
                            await fetch(`${API_URL}/save/${key}`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(loaded[key])
                            });
                        }
                    }
                    alert("Data restored to Server & Local Storage!");
                } else {
                    alert("Data restored locally. Connect to server to sync.");
                }
            } catch (err) { alert("Invalid Backup File"); }
        };
        reader.readAsText(file);
    };

    const renderContent = () => {
        switch (currentSection) {
            case 'dashboard': return <DashboardView db={db} onUpdate={handleUpdateDb} />;
            case 'attendance': return <AttendanceView db={db} onUpdate={handleUpdateDb} />;
            case 'daily_reports': return <DailyReportsView db={db} onAdd={openAddModal} onEdit={openEditModal} onDelete={handleDelete} />;
            case 'reporting_summary': return <ReportingSummaryView db={db} />;
            case 'reporting_summary_detail': return <ReportingSummaryDetailView db={db} />;
            case 'overtime': return <OvertimeView db={db} onAdd={openAddModal} />;
            case 'log_book': return <LogBookView db={db} onAdd={openAddModal} />;
            case 'pol_state': return <PolStateView db={db} onAdd={openAddModal} onUpdate={handleUpdateDb} />;
            case 'budget': return <BudgetView db={db} onAdd={openAddModal} onUpdate={handleUpdateDb} />;
            case 'pol_rs': return <PolRsView db={db} onAdd={openAddModal} onUpdate={handleUpdateDb} onDelete={handleDelete} />;
            case 'pol_exp_rs': return <PolExpRsView db={db} onAdd={openAddModal} onUpdate={handleUpdateDb} onDelete={handleDelete} />;
            case 'pol_monthly': return <PolMonthlyView db={db} onAdd={openAddModal} onUpdate={handleUpdateDb} />;
            case 'pol_utilized': return <PolUtilizedView db={db} onAdd={openAddModal} onUpdate={handleUpdateDb} onDelete={handleDelete} />;
            case 'pol_report': return <PolReportView db={db} onAdd={openAddModal} onEdit={openEditModal} />;
            case 'routes': return <RoutesView db={db} onUpdate={handleUpdateDb} />;
            case 'school_duty': return <SchoolDutyView db={db} onUpdate={handleUpdateDb} />;
            case 'pol_prices': return <PolPricesView db={db} onAdd={openAddModal} onEdit={openEditModal} onDelete={handleDelete} />;
            case 'job_orders': return <JobOrdersView db={db} onAdd={openAddModal} onEdit={openEditModal} onDelete={handleDelete} />;
            case 'spd_reporting': return <SpdReportingView db={db} onAdd={openAddModal} onEdit={openEditModal} onDelete={handleDelete} />;
            case 'pol_soi_ent': return <PolSoiEntView db={db} onUpdate={handleUpdateDb} />;
            default:
                if (SCHEMA[currentSection]) {
                    return <GenericTable 
                        data={db[currentSection] || []} 
                        fields={SCHEMA[currentSection].fields} 
                        title={SCHEMA[currentSection].title}
                        onAdd={openAddModal}
                        onEdit={openEditModal}
                        onRowUpdate={handleRowUpdate}
                        onDelete={handleDelete}
                    />;
                }
                return <div>Section not implemented yet</div>;
        }
    };

    const navItemClass = (section: string) => 
        `flex items-center px-4 py-2.5 transition rounded-lg mb-1 cursor-pointer text-sm font-medium ${currentSection === section ? 'bg-blue-50 text-blue-600 shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-blue-600'}`;

    const modalTitle = SCHEMA[currentSection] 
        ? (editIndex >= 0 ? `Edit ${SCHEMA[currentSection].title}` : `Add to ${SCHEMA[currentSection].title}`)
        : '';

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50">
            {/* Sidebar */}
            <nav className={`sidebar fixed top-0 left-0 h-full w-[260px] bg-white text-slate-600 transition-all duration-300 z-50 shadow-lg border-r border-slate-100 sidebar-scroll overflow-y-auto transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
                <div className="p-6 text-center border-b border-slate-50 mb-2">
                    <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-200">
                        <i className="fas fa-car-side text-white text-xl"></i>
                    </div>
                    <h3 className="text-lg font-bold tracking-tight text-slate-800">NCP TRANSPORT</h3>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-1">Management System</p>
                </div>
                
                <ul className="pb-10 px-3 mt-4">
                    <li><a onClick={() => setCurrentSection('dashboard')} className={navItemClass('dashboard')}><i className="fas fa-home w-6 text-center mr-2"></i> Dashboard</a></li>
                    
                    <li className="px-4 pt-6 pb-2 text-[10px] uppercase text-slate-400 font-bold tracking-widest">Fleet & Staff</li>
                    <li><a onClick={() => setCurrentSection('drivers')} className={navItemClass('drivers')}><i className="fas fa-id-card w-6 text-center mr-2"></i> Drivers</a></li>
                    <li><a onClick={() => setCurrentSection('vehicles')} className={navItemClass('vehicles')}><i className="fas fa-car w-6 text-center mr-2"></i> Vehicles</a></li>
                    <li><a onClick={() => setCurrentSection('attendance')} className={navItemClass('attendance')}><i className="fas fa-calendar-check w-6 text-center mr-2"></i> Attendance</a></li>
                    <li><a onClick={() => setCurrentSection('overtime')} className={navItemClass('overtime')}><i className="fas fa-clock w-6 text-center mr-2"></i> Overtime</a></li>

                    <li className="px-4 pt-6 pb-2 text-[10px] uppercase text-slate-400 font-bold tracking-widest">Operations</li>
                    <li><a onClick={() => setCurrentSection('daily_reports')} className={navItemClass('daily_reports')}><i className="fas fa-clipboard-list w-6 text-center mr-2"></i> Daily Reporting</a></li>
                    <li><a onClick={() => setCurrentSection('reporting_summary')} className={navItemClass('reporting_summary')}><i className="fas fa-chart-pie w-6 text-center mr-2"></i> Summary</a></li>
                    <li><a onClick={() => setCurrentSection('reporting_summary_detail')} className={navItemClass('reporting_summary_detail')}><i className="fas fa-table w-6 text-center mr-2"></i> Detailed Summary</a></li>
                    <li><a onClick={() => setCurrentSection('official_use')} className={navItemClass('official_use')}><i className="fas fa-building w-6 text-center mr-2"></i> Official Use</a></li>
                    <li><a onClick={() => setCurrentSection('private_use')} className={navItemClass('private_use')}><i className="fas fa-user-tag w-6 text-center mr-2"></i> Private Use</a></li>
                    <li><a onClick={() => setCurrentSection('pol_prices')} className={navItemClass('pol_prices')}><i className="fas fa-tag w-6 text-center mr-2"></i> POL Prices</a></li>
                    <li><a onClick={() => setCurrentSection('school_duty')} className={navItemClass('school_duty')}><i className="fas fa-bus w-6 text-center mr-2"></i> School Duty</a></li>
                    <li><a onClick={() => setCurrentSection('conveyance')} className={navItemClass('conveyance')}><i className="fas fa-money-check-alt w-6 text-center mr-2"></i> Conveyance</a></li>

                    <li className="px-4 pt-6 pb-2 text-[10px] uppercase text-slate-400 font-bold tracking-widest">Maintenance</li>
                    <li><a onClick={() => setCurrentSection('job_orders')} className={navItemClass('job_orders')}><i className="fas fa-wrench w-6 text-center mr-2"></i> Job Orders</a></li>
                    <li><a onClick={() => setCurrentSection('spd_reporting')} className={navItemClass('spd_reporting')}><i className="fas fa-file-medical-alt w-6 text-center mr-2"></i> SPD Reporting</a></li>
                    <li><a onClick={() => setCurrentSection('log_book')} className={navItemClass('log_book')}><i className="fas fa-book-open w-6 text-center mr-2"></i> Log Book</a></li>
                    <li><a onClick={() => setCurrentSection('budget')} className={navItemClass('budget')}><i className="fas fa-coins w-6 text-center mr-2"></i> Budget</a></li>
                    
                    <li className="px-4 pt-6 pb-2 text-[10px] uppercase text-slate-400 font-bold tracking-widest">POL Management</li>
                    <li><a onClick={() => setCurrentSection('pol_utilized')} className={navItemClass('pol_utilized')}><i className="fas fa-gas-pump w-6 text-center mr-2"></i> POL Utilized</a></li>
                    <li><a onClick={() => setCurrentSection('pol_rs')} className={navItemClass('pol_rs')}><i className="fas fa-receipt w-6 text-center mr-2"></i> POL Exp (Rs)</a></li>
                    <li><a onClick={() => setCurrentSection('pol_soi_ent')} className={navItemClass('pol_soi_ent')}><i className="fas fa-file-invoice w-6 text-center mr-2"></i> POL SOI & Ent</a></li>
                    <li><a onClick={() => setCurrentSection('pol_monthly')} className={navItemClass('pol_monthly')}><i className="fas fa-calendar-alt w-6 text-center mr-2"></i> POL Monthly</a></li>
                    <li><a onClick={() => setCurrentSection('pol_exp_rs')} className={navItemClass('pol_exp_rs')}><i className="fas fa-wallet w-6 text-center mr-2"></i> POL (Rs)</a></li>
                    <li><a onClick={() => setCurrentSection('pol_report')} className={navItemClass('pol_report')}><i className="fas fa-file-alt w-6 text-center mr-2"></i> POL Report</a></li>
                    <li><a onClick={() => setCurrentSection('pol_state')} className={navItemClass('pol_state')}><i className="fas fa-chart-bar w-6 text-center mr-2"></i> POL State</a></li>

                    <li className="px-4 pt-6 pb-2 text-[10px] uppercase text-slate-400 font-bold tracking-widest">Routes</li>
                    <li><a onClick={() => setCurrentSection('routes')} className={navItemClass('routes')}><i className="fas fa-route w-6 text-center mr-2"></i> Routes</a></li>

                    <li className="px-4 pt-6 pb-2 text-[10px] uppercase text-slate-400 font-bold tracking-widest">System</li>
                    <li><a onClick={backupData} className="flex items-center px-4 py-2.5 text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition rounded-lg mb-1 cursor-pointer text-sm font-medium"><i className="fas fa-download w-6 text-center mr-2"></i> Backup</a></li>
                    <li>
                        <label className="flex items-center px-4 py-2.5 text-slate-500 hover:bg-slate-50 hover:text-blue-600 transition rounded-lg mb-1 cursor-pointer text-sm font-medium">
                            <i className="fas fa-upload w-6 text-center mr-2"></i> Restore
                            <input type="file" style={{ display: 'none' }} onChange={restoreData} />
                        </label>
                    </li>
                </ul>
            </nav>

            {/* Main Content */}
            <div className="main-content flex-1 md:ml-[260px] p-6 transition-all duration-300 overflow-y-auto h-full bg-slate-50">
                <div className="top-bar bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                        <button className="md:hidden p-2 border border-slate-200 rounded text-slate-500 hover:bg-slate-50" onClick={() => setIsSidebarOpen(!isSidebarOpen)}><i className="fas fa-bars"></i></button>
                        <div>
                            <h2 className="text-xl font-bold text-slate-800 m-0 leading-tight">
                                {currentSection === 'reporting_summary' ? 'Reporting Summary' : 
                                 currentSection === 'reporting_summary_detail' ? 'Reporting Summary Detail' :
                                 SCHEMA[currentSection]?.title || 'Dashboard'}
                            </h2>
                            <small className="text-slate-400 font-medium text-xs">{currentDate}</small>
                        </div>
                    </div>
                    <div className="flex gap-2 items-center no-print">
                        <span className={`text-xs font-bold px-2 py-1 rounded border ${serverStatus === 'online' ? 'bg-green-50 text-green-600 border-green-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                            {serverStatus === 'online' ? '● Online' : '○ Offline Mode'}
                        </span>
                        <button className="px-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition text-sm font-medium shadow-sm" onClick={() => window.print()}>
                            <i className="fas fa-print me-2 text-slate-400"></i> Print
                        </button>
                        <div className="flex bg-blue-600 rounded-lg shadow-sm shadow-blue-200 overflow-hidden">
                            <button className="px-3 py-2 text-white font-medium hover:bg-blue-700 transition text-sm flex items-center border-r border-blue-500" onClick={exportExcel}>
                                <i className="fas fa-file-excel me-2"></i> Excel
                            </button>
                            <button className="px-3 py-2 text-white font-medium hover:bg-blue-700 transition text-sm flex items-center" onClick={exportPDF}>
                                <i className="fas fa-file-pdf me-2"></i> PDF
                            </button>
                        </div>
                    </div>
                </div>

                {renderContent()}
            </div>

            <Modal 
                isOpen={modalOpen} 
                onClose={() => setModalOpen(false)} 
                title={modalTitle}
                fields={SCHEMA[currentSection]?.fields || []}
                initialData={editIndex >= 0 ? db[currentSection][editIndex] : {}}
                onSave={handleSaveRecord}
            />
        </div>
    );
}

export default App;
