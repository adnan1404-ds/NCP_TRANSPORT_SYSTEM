
import React, { useState } from 'react';
import { Database, GenericRecord } from '../types';
import Modal from './Modal';
import { SCHEMA } from '../constants';

interface RoutesViewProps {
    db: Database;
    onUpdate: (updatedDb: Database) => void;
}

const RoutesView: React.FC<RoutesViewProps> = ({ db, onUpdate }) => {
    const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
    const [selectedRoute, setSelectedRoute] = useState<GenericRecord | null>(null);
    const [modalConfig, setModalConfig] = useState<{ open: boolean, type: 'route' | 'passenger', editIndex: number, initialData: GenericRecord }>({
        open: false, type: 'route', editIndex: -1, initialData: {}
    });

    const handleSaveRoute = (data: GenericRecord) => {
        const routes = [...(db.routes || [])];
        if (modalConfig.editIndex >= 0) {
            routes[modalConfig.editIndex] = data;
        } else {
            routes.push(data);
        }
        onUpdate({ ...db, routes });
        setModalConfig({ ...modalConfig, open: false });
        if (viewMode === 'detail' && selectedRoute && modalConfig.editIndex >= 0) {
            setSelectedRoute(data);
        }
    };

    const handleSavePassenger = (data: GenericRecord) => {
        if (!selectedRoute) return;
        const passengers = [...(db.route_passengers || [])];
        data.route_id = selectedRoute.id; // Link to route

        if (modalConfig.editIndex >= 0) {
            // Find the global index of the passenger we are editing
            // We need to know which passenger in the filtered list corresponds to which in the global list
            // However, simplicity: we pass the filtered index? No, we need ID or unique ref.
            // Let's store a temporary unique ID or just iterate.
            // Since we don't have unique IDs for passengers, we'll replace based on the assumption that editIndex passed here is the index in the *global* array? 
            // Or we can find it by matching fields.
            // Better: When opening edit modal, find the global index.
            passengers[modalConfig.editIndex] = data;
        } else {
            passengers.push(data);
        }
        onUpdate({ ...db, route_passengers: passengers });
        setModalConfig({ ...modalConfig, open: false });
    };

    const deleteRoute = (index: number) => {
        if (window.confirm("Delete this route?")) {
            const routes = [...db.routes];
            const routeId = routes[index].id;
            routes.splice(index, 1);
            // Also delete passengers
            const passengers = (db.route_passengers || []).filter(p => p.route_id !== routeId);
            onUpdate({ ...db, routes, route_passengers: passengers });
        }
    };

    const deletePassenger = (globalIndex: number) => {
        if (window.confirm("Delete this passenger?")) {
            const passengers = [...db.route_passengers];
            passengers.splice(globalIndex, 1);
            onUpdate({ ...db, route_passengers: passengers });
        }
    };

    const openRouteModal = (index: number = -1) => {
        setModalConfig({
            open: true,
            type: 'route',
            editIndex: index,
            initialData: index >= 0 ? db.routes[index] : {}
        });
    };

    const openPassengerModal = (passenger: GenericRecord | null, globalIndex: number = -1) => {
        setModalConfig({
            open: true,
            type: 'passenger',
            editIndex: globalIndex,
            initialData: passenger || {}
        });
    };

    // Helper to find global index from filtered list
    const getGlobalPassengerIndex = (routeId: string, localIndex: number) => {
        let count = 0;
        for (let i = 0; i < db.route_passengers.length; i++) {
            if (db.route_passengers[i].route_id === routeId) {
                if (count === localIndex) return i;
                count++;
            }
        }
        return -1;
    };

    const filteredPassengers = selectedRoute ? (db.route_passengers || []).filter(p => p.route_id === selectedRoute.id) : [];

    if (viewMode === 'detail' && selectedRoute) {
        return (
            <div id="view-route-detail" className="content-section">
                <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="flex justify-between items-center mb-4 no-print">
                        <button className="text-gray-600 hover:text-ncp-primary font-bold flex items-center gap-2" onClick={() => setViewMode('list')}>
                            <i className="fas fa-arrow-left"></i> Back to Routes
                        </button>
                        <div className="flex gap-2">
                             <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={() => {
                                 const idx = db.routes.findIndex(r => r.id === selectedRoute.id);
                                 openRouteModal(idx);
                             }}><i className="fas fa-edit"></i> Edit Header</button>
                             <button className="bg-ncp-primary text-white px-3 py-1 rounded" onClick={() => openPassengerModal(null)}><i className="fas fa-plus"></i> Add Passenger</button>
                        </div>
                    </div>

                    {/* Spreadsheet Look-alike */}
                    <div className="border border-black overflow-x-auto">
                        <table className="w-full border-collapse text-sm">
                            <tbody>
                                {/* Row 1: Route Name */}
                                <tr className="border-b border-black">
                                    <td className="p-2 border-r border-black font-bold w-10 bg-gray-50"></td>
                                    <td className="p-2 border-r border-black font-bold text-center bg-gray-50 text-lg" colSpan={6}>
                                        {selectedRoute.name} {selectedRoute.desc} <span className="float-right font-normal text-sm ml-4">Commuters {selectedRoute.total_commuters}</span>
                                    </td>
                                </tr>
                                {/* Row 2: Driver Info */}
                                <tr className="border-b border-black">
                                    <td className="p-2 border-r border-black font-bold bg-gray-50"></td>
                                    <td className="p-2 border-r border-black font-bold w-32">Driver</td>
                                    <td className="p-2 border-r border-black text-center">{selectedRoute.driver_name}</td>
                                    <td className="p-2 border-r border-black text-center font-bold bg-gray-50">{selectedRoute.driver_id}</td>
                                    <td className="p-2 border-r border-black font-bold w-40">Vehicle Commander</td>
                                    <td className="p-2 border-r border-black text-center">{selectedRoute.vehicle_commander}</td>
                                    <td className="p-2 border-r border-black text-center font-bold">{filteredPassengers.length}</td>
                                </tr>
                                {/* Row 3: Contact & Vehicle */}
                                <tr className="border-b border-black">
                                    <td className="p-2 border-r border-black font-bold bg-gray-50"></td>
                                    <td className="p-2 border-r border-black font-bold">Contact</td>
                                    <td className="p-2 border-r border-black text-center">{selectedRoute.driver_contact}</td>
                                    <td className="p-2 border-r border-black text-center font-bold bg-gray-50">{selectedRoute.vehicle_type}</td>
                                    <td className="p-2 border-r border-black font-bold">Contact No</td>
                                    <td className="p-2 border-r border-black text-center">{selectedRoute.commander_contact}</td>
                                    <td className="p-2 border-r border-black"></td>
                                </tr>
                                {/* Row 4: Path */}
                                <tr className="border-b border-black">
                                    <td className="p-2 border-r border-black font-bold bg-gray-50"></td>
                                    <td className="p-2 border-r border-black font-bold text-center">Path</td>
                                    <td className="p-2 border-r border-black text-center whitespace-pre-wrap" colSpan={5}>
                                        {selectedRoute.route_path}
                                    </td>
                                </tr>
                                {/* Row 5: Header for Table */}
                                <tr className="border-b border-black bg-gray-200 font-bold text-center">
                                    <td className="p-2 border-r border-black"></td>
                                    <td className="p-2 border-r border-black">Sr</td>
                                    <td className="p-2 border-r border-black">Employee Name</td>
                                    <td className="p-2 border-r border-black">Desg & SPS</td>
                                    <td className="p-2 border-r border-black">Address</td>
                                    <td className="p-2 border-r border-black">Pick/ Drop Point</td>
                                    <td className="p-2 border-r border-black">Remarks</td>
                                </tr>
                                {/* Rows: Passengers */}
                                {filteredPassengers.map((p, i) => (
                                    <tr key={i} className="border-b border-black hover:bg-yellow-50">
                                        <td className="p-1 border-r border-black text-center no-print">
                                            <div className="flex flex-col gap-1">
                                                <button className="text-blue-500 text-xs" onClick={() => {
                                                    const globalIdx = getGlobalPassengerIndex(selectedRoute.id as string, i);
                                                    openPassengerModal(p, globalIdx);
                                                }}><i className="fas fa-pencil"></i></button>
                                                <button className="text-red-500 text-xs" onClick={() => {
                                                    const globalIdx = getGlobalPassengerIndex(selectedRoute.id as string, i);
                                                    deletePassenger(globalIdx);
                                                }}><i className="fas fa-trash"></i></button>
                                            </div>
                                        </td>
                                        <td className="p-2 border-r border-black text-center">{p.sr || i + 1}</td>
                                        <td className="p-2 border-r border-black">{p.emp_name}</td>
                                        <td className="p-2 border-r border-black text-center">{p.designation}</td>
                                        <td className="p-2 border-r border-black text-center">{p.address}</td>
                                        <td className="p-2 border-r border-black text-center">{p.pick_drop}</td>
                                        <td className="p-2 border-r border-black text-center">{p.remarks}</td>
                                    </tr>
                                ))}
                                {/* Empty Rows Filler */}
                                {Array.from({ length: Math.max(0, 10 - filteredPassengers.length) }).map((_, i) => (
                                    <tr key={`empty-${i}`} className="border-b border-black h-8">
                                        <td className="p-1 border-r border-black bg-gray-50"></td>
                                        <td className="p-2 border-r border-black"></td>
                                        <td className="p-2 border-r border-black"></td>
                                        <td className="p-2 border-r border-black"></td>
                                        <td className="p-2 border-r border-black"></td>
                                        <td className="p-2 border-r border-black"></td>
                                        <td className="p-2 border-r border-black"></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                {/* Modals */}
                <Modal 
                    isOpen={modalConfig.open && modalConfig.type === 'route'}
                    onClose={() => setModalConfig({ ...modalConfig, open: false })}
                    title={modalConfig.editIndex >= 0 ? "Edit Route Info" : "Create New Route"}
                    fields={SCHEMA.routes.fields}
                    initialData={modalConfig.initialData}
                    onSave={handleSaveRoute}
                />
                <Modal 
                    isOpen={modalConfig.open && modalConfig.type === 'passenger'}
                    onClose={() => setModalConfig({ ...modalConfig, open: false })}
                    title={modalConfig.editIndex >= 0 ? "Edit Passenger" : "Add Passenger"}
                    fields={SCHEMA.route_passengers.fields}
                    initialData={modalConfig.initialData}
                    onSave={handleSavePassenger}
                />
            </div>
        );
    }

    // List Mode
    return (
        <div id="view-routes-list" className="content-section">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-6">
                    <h5 className="text-xl font-bold text-ncp-primary">Active Routes</h5>
                    <button className="bg-ncp-primary text-white py-2 px-4 rounded hover:bg-ncp-dark transition" onClick={() => openRouteModal(-1)}>
                        <i className="fas fa-plus me-2"></i> Add New Route
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(db.routes || []).map((route, i) => (
                        <div key={i} className="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-lg transition cursor-pointer relative group" onClick={() => { setSelectedRoute(route); setViewMode('detail'); }}>
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition">
                                <button className="text-red-500 hover:text-red-700 bg-white rounded-full p-1 shadow" onClick={(e) => { e.stopPropagation(); deleteRoute(i); }}>
                                    <i className="fas fa-trash"></i>
                                </button>
                            </div>
                            <h3 className="text-lg font-bold text-ncp-primary mb-1">{route.name}</h3>
                            <p className="text-sm text-gray-500 mb-3">{route.desc}</p>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-600">
                                    <i className="fas fa-user-tie w-5"></i> <span>{route.driver_name || 'No Driver'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <i className="fas fa-bus w-5"></i> <span>{route.vehicle_type || 'No Vehicle'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <i className="fas fa-users w-5"></i> <span>{(db.route_passengers || []).filter(p => p.route_id === route.id).length} Passengers</span>
                                </div>
                            </div>
                            <div className="mt-4 pt-3 border-t border-gray-100 text-center text-ncp-gold font-bold text-sm">
                                View Details &rarr;
                            </div>
                        </div>
                    ))}
                    {(db.routes || []).length === 0 && (
                        <div className="col-span-full text-center py-10 text-gray-400">
                            <i className="fas fa-route fa-3x mb-3"></i>
                            <p>No routes defined yet.</p>
                        </div>
                    )}
                </div>
            </div>
             <Modal 
                isOpen={modalConfig.open && modalConfig.type === 'route'}
                onClose={() => setModalConfig({ ...modalConfig, open: false })}
                title={modalConfig.editIndex >= 0 ? "Edit Route Info" : "Create New Route"}
                fields={SCHEMA.routes.fields}
                initialData={modalConfig.initialData}
                onSave={handleSaveRoute}
            />
        </div>
    );
};

export default RoutesView;
