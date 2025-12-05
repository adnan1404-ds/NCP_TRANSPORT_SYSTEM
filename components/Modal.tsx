

import React, { useEffect, useState } from 'react';
import { FieldSchema, GenericRecord } from '../types';

interface ModalProps {
    title: string;
    fields: FieldSchema[];
    initialData?: GenericRecord;
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: GenericRecord) => void;
}

const Modal: React.FC<ModalProps> = ({ title, fields, initialData, isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState<GenericRecord>({});

    useEffect(() => {
        if (isOpen) {
            setFormData(initialData || {});
        }
    }, [isOpen, initialData]);

    const handleChange = (name: string, value: string | number) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-[2000] flex items-center justify-center p-4">
            <div className="bg-white rounded-lg w-full max-w-3xl shadow-2xl transform transition-all">
                <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-white rounded-t-lg">
                    <h5 className="text-xl font-bold text-ncp-primary">{title}</h5>
                    <button type="button" className="text-gray-400 hover:text-gray-600 focus:outline-none" onClick={onClose}>
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {fields.map((field) => (
                            <div key={field.name} className={field.type === 'textarea' ? 'col-span-1 md:col-span-2' : 'col-span-1'}>
                                <label className="block text-sm font-medium text-gray-600 mb-1">{field.label}</label>
                                {field.type === 'select' ? (
                                    <select
                                        className="mt-1 block w-full py-2 px-3 border border-gray-200 bg-white rounded-md shadow-sm focus:outline-none focus:ring-ncp-primary focus:border-ncp-primary sm:text-sm"
                                        value={formData[field.name] ?? ''}
                                        onChange={(e) => handleChange(field.name, e.target.value)}
                                    >
                                        <option value="">Select...</option>
                                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                ) : field.type === 'textarea' ? (
                                    <textarea
                                        rows={3}
                                        className="mt-1 block w-full py-2 px-3 border border-gray-200 bg-white rounded-md shadow-sm focus:outline-none focus:ring-ncp-primary focus:border-ncp-primary sm:text-sm"
                                        value={formData[field.name] ?? ''}
                                        onChange={(e) => handleChange(field.name, e.target.value)}
                                    />
                                ) : (
                                    <input
                                        type={field.type}
                                        className="mt-1 block w-full py-2 px-3 border border-gray-200 bg-white rounded-md shadow-sm focus:outline-none focus:ring-ncp-primary focus:border-ncp-primary sm:text-sm"
                                        value={formData[field.name] ?? ''}
                                        onChange={(e) => handleChange(field.name, e.target.value)}
                                    />
                                )}
                            </div>
                        ))}
                    </form>
                </div>
                <div className="flex justify-end gap-2 p-5 border-t border-gray-100 bg-white rounded-b-lg">
                    <button type="button" className="px-4 py-2 bg-white text-gray-600 border border-gray-200 rounded hover:bg-gray-50 transition" onClick={onClose}>Close</button>
                    <button type="button" className="px-4 py-2 bg-ncp-primary text-white rounded hover:bg-ncp-dark transition" onClick={() => onSave(formData)}>Save Record</button>
                </div>
            </div>
        </div>
    );
};

export default Modal;
