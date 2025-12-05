

import { Database, DbSchema } from './types';

export const SCHEMA: DbSchema = {
    vehicles: {
        title: "Vehicle Fleet",
        fields: [
            { name: "sr", label: "Sr", type: "number", required: true },
            { name: "model", label: "Model", type: "text", required: true },
            { name: "reg_no", label: "Reg #", type: "text", required: true },
            { name: "make_type", label: "Make & Type", type: "text", required: true },
            { name: "ep_cc", label: "EP(CC)", type: "text" },
            { name: "chassis_no", label: "Chassis #", type: "text" },
            { name: "engine_no", label: "Engine #", type: "text" },
            { name: "color", label: "Color", type: "text" },
            { name: "detail", label: "Detail", type: "text" },
            { name: "remarks", label: "Remarks", type: "text" }
        ]
    },
    drivers: {
        title: "Driver Database",
        fields: [
            { name: "sr", label: "Sr", type: "number", required: true },
            { name: "emp_nmbr", label: "Emp #", type: "text", required: true },
            { name: "name", label: "Full Name", type: "text", required: true },
            { name: "cnic", label: "CNIC", type: "text", required: true },
            { name: "contact", label: "Contact No", type: "text" },
            { name: "account_nmbr", label: "Account #", type: "text" },
            { name: "duty_type", label: "Duty Type", type: "select", options: ["General", "Shift", "Entitled"] },
            { name: "designation", label: "Designation", type: "select", options: ["Driver-I", "Driver-II", "Head Driver"] }
        ]
    },
    overtime: {
        title: "Overtime Records",
        fields: [
            { name: "date", label: "Date", type: "date" },
            { name: "driver", label: "Driver Name", type: "text" },
            { name: "vehicle", label: "Vehicle", type: "text" },
            { name: "duty", label: "Duty", type: "text" },
            { name: "time_from", label: "Time From", type: "time" },
            { name: "time_to", label: "Time To", type: "time" },
            { name: "hours", label: "Hours", type: "number" },
            { name: "rate", label: "Rate", type: "number" }
        ]
    },
    daily_reports: {
        title: "Daily Movement Report",
        fields: [
            { name: "date", label: "Date", type: "date", required: true },
            { name: "type", label: "Type", type: "select", options: ["Official", "Private"], required: true },
            { name: "vehicle_reg", label: "Veh Reg No", type: "text", required: true },
            { name: "officer", label: "Officer/Staff", type: "text" },
            { name: "coe", label: "CoEs / Setup", type: "select", options: [
                "NCP Central Setup (Estate)", "NCP Central Setup (Admin)", "NCP Central Setup (Tpt)", 
                "NCP Central Setup (Fin)", "NCP Central Setup (Proc)", "NCP Central Setup (HR)", 
                "NCP Central Setup (Sec)", "NCP Central Setup (IT)", "NCP Central Setup (CAAD)",
                "DG Sectt", "CoE AITeC", "CoE NINVAST", "CoE Physics", "CoE PIAM3D"
            ] },
            { name: "destination", label: "Destination", type: "text" },
            { name: "duty_detail", label: "Duty Detail", type: "text" },
            { name: "driver", label: "Driver Name", type: "text", required: true },
            { name: "time_out", label: "Time Out", type: "time" },
            { name: "meter_out", label: "Meter Out", type: "number", required: true },
            { name: "time_in", label: "Time IN", type: "time" },
            { name: "meter_in", label: "Meter IN", type: "number", required: true },
            { name: "average", label: "Avg (Km/L)", type: "number", required: true },
            { name: "fuel_type", label: "Fuel Type", type: "select", options: ["Petrol", "Diesel"], required: true },
            { name: "remarks", label: "Remarks", type: "text" },
            { name: "kms", label: "KMs", type: "number" },
            { name: "liters", label: "Liters", type: "number" }
        ]
    },
    official_use: { 
        title: "Official Use Reporting", 
        fields: [{ name: "date", label: "Date", type: "date" }, { name: "description", label: "Description", type: "text" }, { name: "remarks", label: "Remarks", type: "text" }] 
    },
    private_use: { 
        title: "Private Use Records", 
        fields: [{ name: "sr", label: "Sr", type: "number" }, { name: "date", label: "Date", type: "date" }, { name: "day", label: "Day", type: "text" }, { name: "pin", label: "PIN", type: "text" }, { name: "name_desig", label: "Name & Designation", type: "text" }, { name: "reg", label: "Reg", type: "text" }, { name: "mtr_out", label: "Mtr Out", type: "number" }, { name: "mtr_in", label: "Mtr In", type: "number" }, { name: "kms", label: "KMs", type: "number" }, { name: "veh_avg", label: "Veh Avg", type: "number" }, { name: "fuel_cons", label: "Fuel Cons", type: "number" }, { name: "fuel_price", label: "Fuel Price", type: "number" }, { name: "amount", label: "Amount", type: "number" }, { name: "total", label: "Total", type: "number" }] 
    },
    pol_prices: { title: "POL Prices", fields: [{ name: "date", label: "Effective Date", type: "date" }, { name: "petrol", label: "Petrol Price", type: "number" }, { name: "diesel", label: "Diesel Price", type: "number" }] },
    school_duty: { 
        title: "Private Use (School Duty)", 
        fields: [
            { name: "date", label: "Date", type: "date", required: true }, 
            { name: "reg", label: "Reg No", type: "text", required: true }, 
            { name: "mtr_out", label: "Mtr Out", type: "number", required: true }, 
            { name: "mtr_in", label: "Mtr In", type: "number", required: true }, 
            { name: "veh_avg", label: "Veh Avg (Km/L)", type: "number", required: true }, 
            { name: "fuel_price", label: "Fuel Price (Rs)", type: "number", required: true }, 
            { name: "dvr_ovt", label: "Driver Ovt (Rs)", type: "number" }, 
            { name: "remarks", label: "Remarks", type: "text" },
            // Calculated fields below
            { name: "kms", label: "KMs", type: "number" }, 
            { name: "fuel_cons", label: "Fuel Cons (L)", type: "number" }, 
            { name: "amount", label: "Amount (Rs)", type: "number" }
        ] 
    },
    school_employees: {
        title: "School Duty - Registered Employees",
        fields: [
            { name: "pin", label: "PIN / Emp No", type: "text", required: true },
            { name: "name", label: "Name", type: "text", required: true },
            { name: "designation", label: "Designation", type: "text" },
            { name: "org", label: "Organization", type: "select", options: ["NCP", "KRL", "School Facility"], required: true },
            { name: "children_count", label: "No. of Children", type: "number", required: true },
        ]
    },
    conveyance: { title: "Conveyance Allowance", fields: [{ name: "month", label: "Month", type: "text" }, { name: "name", label: "Employee Name", type: "text" }, { name: "days", label: "Days", type: "number" }, { name: "amount", label: "Amount", type: "number" }] },
    job_orders: { 
        title: "Job Order (FY 2025-26)", 
        fields: [
            { name: "jo_number", label: "JO #", type: "text", required: true },
            { name: "date", label: "Date", type: "date", required: true },
            { name: "day", label: "Day", type: "text" }, 
            { name: "make_type", label: "Make & Type", type: "text" }, 
            { name: "reg_no", label: "Registration Number", type: "text", required: true }, 
            { name: "usage_type", label: "Veh Used For", type: "select", options: ["Shift", "Adm", "General", "Entitled"] },
            { name: "driver_info", label: "Driver Name & NCP #", type: "text" },
            { name: "workshop", label: "Panel Workshop", type: "text" },
            { name: "bill_amount", label: "Bill Amount", type: "number" },
            { name: "kms_prev", label: "KMS (Previous)", type: "number" },
            { name: "kms_pres", label: "KMS (Present)", type: "number" },
            { name: "fault_desc", label: "Fault Description", type: "textarea" },
        ] 
    },
    spd_reporting: { 
        title: "SPD Reporting (Repair & Maintenance)", 
        fields: [
            { name: "date", label: "Date", type: "date", required: true },
            { name: "sr", label: "Ser", type: "number" },
            { name: "wo_number", label: "WO #", type: "text" },
            { name: "make_type", label: "Make & Type", type: "text" },
            { name: "reg_no", label: "Regn Number", type: "text" },
            { name: "usage_type", label: "Usage", type: "select", options: ["Shift", "Entitled", "General", "Adm"] },
            { name: "driver", label: "Driver Name & NCP #", type: "text" },
            { name: "fault", label: "Fault Description", type: "textarea" },
            { name: "work_done", label: "Work Done", type: "textarea" },
            { name: "bill_no", label: "Bill Number", type: "text" }
        ] 
    },
    log_book: { title: "Log Book Entries", fields: [{ name: "date", label: "Date", type: "date" }, { name: "vehicle", label: "Vehicle", type: "text" }, { name: "srv_no", label: "SRV #", type: "text" }, { name: "repairs", label: "Repairs Details (Multiline)", type: "textarea" }, { name: "cost", label: "Cost (Multiline)", type: "textarea" }, { name: "total_cost", label: "Total Cost", type: "number" }, { name: "voucher_no", label: "Voucher No", type: "text" }] },
    budget: { 
        title: "R & M Budget Plan", 
        fields: [
            { name: "category", label: "Category", type: "select", options: ["Entitled Vehicles", "Shift Vehicles", "General Duty Vehicles", "Auctioned Vehicles"] },
            { name: "sr", label: "Sr", type: "number" },
            { name: "reg_no", label: "Veh Reg No", type: "text" },
            { name: "make_type", label: "Make & Type", type: "text" },
            { name: "oil_rate", label: "Oil Change Rate (Rs)", type: "number" },
            { name: "oil_count", label: "Oil Changes (Qty)", type: "number" },
            { name: "spare_tyres", label: "Tyres Budget", type: "number" },
            { name: "spare_susp", label: "Suspension Budget", type: "number" },
            { name: "spare_leather", label: "Leather/AC Budget", type: "number" },
            { name: "spare_engine", label: "Engine O/Haul Budget", type: "number" },
            { name: "spare_cosmetics", label: "Cosmetics Budget", type: "number" },
            { name: "spare_misc", label: "Misc Budget", type: "number" },
            { name: "exp_upto", label: "Expense Upto Date", type: "number" }
        ] 
    },
    pol_utilized: { 
        title: "POL Utilized", 
        fields: [
            { name: "sr", label: "Sr No", type: "number" },
            { name: "type_of_veh", label: "Type of Veh", type: "text" },
            { name: "officer", label: "Name of Offr", type: "text" },
            { name: "reg_no", label: "Veh Reg #", type: "text" },
            { name: "model", label: "Model", type: "text" },
            { name: "fuel_type", label: "Petrol", type: "select", options: ["Petrol", "Diesel"] },
            { name: "jan", label: "Jan-25", type: "number" },
            { name: "feb", label: "Feb-25", type: "number" },
            { name: "mar", label: "Mar-25", type: "number" },
            { name: "apr", label: "Apr-25", type: "number" },
            { name: "may", label: "May-25", type: "number" },
            { name: "jun", label: "Jun-25", type: "number" },
            { name: "jul", label: "Jul-25", type: "number" },
            { name: "aug", label: "Aug-25", type: "number" },
            { name: "sep", label: "Sep-25", type: "number" },
            { name: "oct", label: "Oct-25", type: "number" },
            { name: "nov", label: "Nov-25", type: "number" },
            { name: "dec", label: "Dec-25", type: "number" },
            { name: "limit", label: "Limit", type: "number" }
        ] 
    },
    pol_exp_rs: { 
        title: "POL (Rs)", 
        fields: [
            { name: "sr", label: "Sr", type: "number" },
            { name: "type_of_veh", label: "Type of Veh", type: "text" },
            { name: "reg_no", label: "Reg #", type: "text" },
            { name: "officer", label: "Name of Offr / User", type: "text" },
            { name: "jan", label: "Jan-25", type: "number" },
            { name: "feb", label: "Feb-25", type: "number" },
            { name: "mar", label: "Mar-25", type: "number" },
            { name: "apr", label: "Apr-25", type: "number" },
            { name: "may", label: "May-25", type: "number" },
            { name: "jun", label: "Jun-25", type: "number" },
            { name: "jul", label: "Jul-25", type: "number" },
            { name: "aug", label: "Aug-25", type: "number" },
            { name: "sep", label: "Sep-25", type: "number" },
            { name: "oct", label: "Oct-25", type: "number" },
            { name: "nov", label: "Nov-25", type: "number" },
            { name: "dec", label: "Dec-25", type: "number" }
        ] 
    },
    pol_monthly: { 
        title: "POL - Limit (Authorized)", 
        fields: [
            { name: "sr", label: "Sr", type: "number", required: true }, 
            { name: "type_of_veh", label: "Type of Veh", type: "text", required: true }, 
            { name: "held_vehs", label: "Held Vehs", type: "text" }, 
            { name: "reg_no", label: "Reg No", type: "text", required: true }, 
            { name: "fuel_type", label: "Fuel Type", type: "select", options: ["Petrol", "Diesel"], required: true }, 
            { name: "category", label: "Category", type: "select", options: ["Admin / General", "Shift"], required: true },
            { name: "limit", label: "Monthly Limit", type: "number", required: true },
            { name: "jul", label: "Jul", type: "number" },
            { name: "aug", label: "Aug", type: "number" },
            { name: "sep", label: "Sep", type: "number" },
            { name: "oct", label: "Oct", type: "number" },
            { name: "nov", label: "Nov", type: "number" },
            { name: "dec", label: "Dec", type: "number" },
            { name: "jan", label: "Jan", type: "number" },
            { name: "feb", label: "Feb", type: "number" },
            { name: "mar", label: "Mar", type: "number" },
            { name: "apr", label: "Apr", type: "number" },
            { name: "may", label: "May", type: "number" },
            { name: "jun", label: "Jun", type: "number" }
        ] 
    },
    pol_rs: { 
        title: "POL Expenditure (Rs)", 
        fields: [
            { name: "sr", label: "Sr", type: "number", required: true },
            { name: "type_of_veh", label: "Type of Veh", type: "text" },
            { name: "held_vehs", label: "Held Vehs / User", type: "text" },
            { name: "reg_no", label: "Reg #", type: "text" },
            { name: "model", label: "Model", type: "text" },
            { name: "category", label: "Category", type: "select", options: ["Entitle & SOI Vehicles - NCP Fleet", "Other"], required: true },
            { name: "jan", label: "Jan", type: "number" },
            { name: "feb", label: "Feb", type: "number" },
            { name: "mar", label: "Mar", type: "number" },
            { name: "apr", label: "Apr", type: "number" },
            { name: "may", label: "May", type: "number" },
            { name: "jun", label: "Jun", type: "number" },
            { name: "jul", label: "Jul", type: "number" },
            { name: "aug", label: "Aug", type: "number" },
            { name: "sep", label: "Sep", type: "number" },
            { name: "oct", label: "Oct", type: "number" },
            { name: "nov", label: "Nov", type: "number" },
            { name: "dec", label: "Dec", type: "number" }
        ] 
    },
    pol_report: { 
        title: "POL Report", 
        fields: [
            { name: "month", label: "Month", type: "select", options: ["July", "August", "September", "October", "November", "December", "January", "February", "March", "April", "May", "June"], required: true },
            { name: "year", label: "Year", type: "text", required: true },
            // Entitled Petrol
            { name: "ent_petrol_qty", label: "Entitled (Petrol) Qty", type: "number" },
            { name: "ent_petrol_exp", label: "Entitled (Petrol) Exp (Rs)", type: "number" },
            { name: "ent_petrol_pso", label: "Entitled (Petrol) PSO (Rs)", type: "number" },
            // Shift Diesel
            { name: "shift_diesel_qty", label: "Shift (Diesel) Qty", type: "number" },
            { name: "shift_diesel_exp", label: "Shift (Diesel) Exp (Rs)", type: "number" },
            { name: "shift_diesel_pso", label: "Shift (Diesel) PSO (Rs)", type: "number" },
            // Gen Petrol
            { name: "gen_petrol_qty", label: "General (Petrol) Qty", type: "number" },
            { name: "gen_petrol_exp", label: "General (Petrol) Exp (Rs)", type: "number" },
            { name: "gen_petrol_pso", label: "General (Petrol) PSO (Rs)", type: "number" },
            // Gen Diesel
            { name: "gen_diesel_qty", label: "General (Diesel) Qty", type: "number" },
            { name: "gen_diesel_exp", label: "General (Diesel) Exp (Rs)", type: "number" },
            { name: "gen_diesel_pso", label: "General (Diesel) PSO (Rs)", type: "number" },
        ] 
    },
    pol_state: { title: "POL State", fields: [{ name: "sr", label: "Sr", type: "number" }, { name: "month", label: "Month", type: "text" }, { name: "d_24_25", label: "Diesel (24-25)", type: "number" }, { name: "p_24_25", label: "Petrol (24-25)", type: "number" }, { name: "t_24_25", label: "Total (24-25)", type: "number" }, { name: "d_25_26", label: "Diesel (25-26)", type: "number" }, { name: "p_25_26", label: "Petrol (25-26)", type: "number" }, { name: "t_25_26", label: "Total (25-26)", type: "number" }] },
    routes: { 
        title: "Route Management", 
        fields: [
            { name: "id", label: "Route ID (Unique, e.g. R-01)", type: "text", required: true },
            { name: "name", label: "Route Name (e.g. Route-I)", type: "text", required: true },
            { name: "desc", label: "Description (e.g. High Court Road)", type: "text" },
            { name: "total_commuters", label: "Commuters Count", type: "text" },
            { name: "driver_name", label: "Driver Name", type: "text" },
            { name: "driver_id", label: "Driver ID/Reg", type: "text" },
            { name: "driver_contact", label: "Driver Contact", type: "text" },
            { name: "vehicle_commander", label: "Vehicle Commander", type: "text" },
            { name: "commander_contact", label: "Commander Contact", type: "text" },
            { name: "vehicle_type", label: "Vehicle Type", type: "text" },
            { name: "route_path", label: "Route Path", type: "textarea" }
        ] 
    },
    route_passengers: {
        title: "Route Passengers",
        fields: [
            { name: "sr", label: "Sr No", type: "number" },
            { name: "emp_name", label: "Employee Name", type: "text" },
            { name: "designation", label: "Designation & SPS", type: "text" },
            { name: "address", label: "Address", type: "text" },
            { name: "pick_drop", label: "Pick/Drop Point", type: "text" },
            { name: "remarks", label: "Remarks", type: "text" }
        ]
    },
    pol_soi_entries: {
        title: "POL SOI Daily Entries",
        fields: [
            { name: "vehicle_reg", label: "Vehicle Reg", type: "text" },
            { name: "date", label: "Date", type: "date" },
            { name: "odometer", label: "Odometer", type: "number" },
            { name: "voucher_no", label: "Voucher #", type: "text" },
            { name: "qty", label: "Qty (Ltr)", type: "number" },
            { name: "amount", label: "Amount", type: "number" }
        ]
    },
    pol_soi_monthly: {
        title: "POL SOI Monthly Summary",
        fields: [
            { name: "vehicle_reg", label: "Vehicle Reg", type: "text" },
            { name: "month_year", label: "Month-Year (YYYY-MM)", type: "text" },
            { name: "meter_start", label: "Meter 1st", type: "number" },
            { name: "meter_end", label: "Meter 31st", type: "number" },
            { name: "fuel_in_tank", label: "Fuel in Tank", type: "number" },
            { name: "opening_balance", label: "Bal B/F (Override)", type: "number" }
        ]
    }
};

export const DEMO_DATA: Database = {
    vehicles: [
        { sr: 1, model: "2024", reg_no: "FAA-204", make_type: "Toyota ALTAS", ep_cc: "1600cc", chassis_no: "ABC-12345", engine_no: "ENG-9988", color: "White", detail: "DG Use", remarks: "Good" },
        { sr: 2, model: "2018", reg_no: "NCP-205", make_type: "Honda Civic", ep_cc: "1800cc", chassis_no: "HMC-55443", engine_no: "R18-7766", color: "Black", detail: "Director Assigned", remarks: "Maintenance Due" }
    ],
    drivers: [
        { sr: 1, emp_nmbr: "NCP-101", name: "Muhammad Akram", cnic: "37405-1122334-1", contact: "0300-1234567", account_nmbr: "1234567890", duty_type: "Morning", designation: "Driver-I" },
        { sr: 2, emp_nmbr: "NCP-102", name: "Sajid Ali", cnic: "61101-9988776-3", contact: "0333-9876543", account_nmbr: "0987654321", duty_type: "General", designation: "Head Driver" }
    ],
    attendance: [
        { date: "2025-11-01", driver: "Muhammad Akram", status: "P", ot_hours: 2 },
        { date: "2025-11-02", driver: "Muhammad Akram", status: "R", ot_hours: 4 },
        { date: "2025-11-03", driver: "Muhammad Akram", status: "C", ot_hours: 0 }
    ],
    overtime: [
        { date: "2025-11-01", driver: "Muhammad Akram", vehicle: "NCP-101", duty: "Airport Pick", time_from: "17:00", time_to: "19:00", hours: 2, rate: 80, amount: 160 }
    ],
    log_book: [
        { date: "2025-07-18", vehicle: "NCP-101", srv_no: "SRV #0425", repairs: "Oil Filter\nAir Filter\n2.5 Ltrs Engine Oil", cost: "600\n750\n1350", total_cost: 2906.25, voucher_no: "5371" }
    ],
    budget: [
        { category: "Entitled Vehicles", sr: 1, reg_no: "GY-845", make_type: "Toyota Corolla", oil_rate: 12500, oil_count: 12, exp_upto: 0 },
        { category: "Entitled Vehicles", sr: 2, reg_no: "GD-469", make_type: "Toyota Corolla", oil_rate: 12500, oil_count: 12, exp_upto: 0 },
        { category: "Entitled Vehicles", sr: 3, reg_no: "GD-470", make_type: "Toyota Corolla", oil_rate: 12500, oil_count: 8, exp_upto: 0 },
        { category: "Shift Vehicles", sr: 1, reg_no: "GS-325", make_type: "Toyota Coaster", oil_rate: 22500, oil_count: 8, exp_upto: 0 },
        { category: "General Duty Vehicles", sr: 1, reg_no: "IDN-4409", make_type: "Toyota Corolla", oil_rate: 12500, oil_count: 10, exp_upto: 0 }
    ],
    pol_state: [
        { sr: 1, month: "July", d_24_25: 3436, p_24_25: 5021, t_24_25: 8457, d_25_26: 3500, p_25_26: 5100, t_25_26: 8600 },
        { sr: 2, month: "August", d_24_25: 3363, p_24_25: 4515, t_24_25: 7878, d_25_26: 3400, p_25_26: 4600, t_25_26: 8000 }
    ],
    pol_rs: [
        { sr: 1, category: "Entitle & SOI Vehicles - NCP Fleet", type_of_veh: "Toyota Altis", held_vehs: "Dr. Qaisar Ahsan, Director General NCP", reg_no: "FAA-204", model: "2024", jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
        { sr: 2, category: "Entitle & SOI Vehicles - NCP Fleet", type_of_veh: "Toyota Corolla", held_vehs: "Dr. Ishaq Ahmad, chief Manager", reg_no: "GAC 389", model: "2016", jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 }
    ],
    pol_exp_rs: [
        { sr: 1, type_of_veh: "Toyota Altis", reg_no: "FAA-204", officer: "DG NCP", jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
        { sr: 2, type_of_veh: "Honda Civic", reg_no: "NCP-205", officer: "Director", jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 }
    ],
    pol_monthly: [
        { sr: 1, type_of_veh: "Toyota Altis", reg_no: "GAD-860", held_vehs: "GAD-860", fuel_type: "Petrol", category: "Admin / General", limit: 400 },
        { sr: 2, type_of_veh: "Toyota Corolla", reg_no: "IDN-4409", held_vehs: "IDN-4409", fuel_type: "Petrol", category: "Admin / General", limit: 300 },
        { sr: 3, type_of_veh: "Toyota Corolla", reg_no: "GK-772", held_vehs: "GK-772", fuel_type: "Petrol", category: "Admin / General", limit: 300 },
        { sr: 4, type_of_veh: "Honda Civi VTI", reg_no: "GD-092", held_vehs: "GD-092", fuel_type: "Petrol", category: "Admin / General", limit: 350 },
        { sr: 11, type_of_veh: "Revo", reg_no: "GAF-693", held_vehs: "GAF-693", fuel_type: "Diesel", category: "Admin / General", limit: 500 },
        { sr: 12, type_of_veh: "Toyota Corolla", reg_no: "IDM-6596", held_vehs: "IDM-6596", fuel_type: "Diesel", category: "Admin / General", limit: 300 },
        { sr: 1, type_of_veh: "Toyota Coaster", reg_no: "GS-324", held_vehs: "GS-324", fuel_type: "Diesel", category: "Shift", limit: 650 },
        { sr: 2, type_of_veh: "Toyota Coaster", reg_no: "GS-325", held_vehs: "GS-325", fuel_type: "Diesel", category: "Shift", limit: 500 }
    ],
    routes: [
        { id: "R-01", name: "Route-I", desc: "(High Court Road)", total_commuters: "24 (25)", driver_name: "Ibrar Hussian", driver_id: "GT-829", driver_contact: "0330-0071511", vehicle_commander: "Iftikhar Ahmed", commander_contact: "0320-0869909", vehicle_type: "Toyota Coaster", route_path: "Bahria Phase 8 (02) -> High Court Road (03) -> Jan Shadi Hall (01) -> Ammar Chowk (01) -> Old Airport Road (06) -> Express Highway (10) NCP" }
    ],
    route_passengers: [
        { route_id: "R-01", sr: 1, emp_name: "Dr. Shahin Muhammad Iqbal", designation: "GM /SPS 10", address: "", pick_drop: "Bahria Phase 8", remarks: "" },
        { route_id: "R-01", sr: 2, emp_name: "Miss Wajiha Rahim", designation: "AM/SPS-08", address: "", pick_drop: "Bahria Phase 8", remarks: "" }
    ],
    spd_reporting: [
        { date: "2025-08-15", wo_number: "WO-001", make_type: "Toyota Corolla", reg_no: "GAA-123", usage_type: "General", driver: "Ahmed (NCP-101)", fault: "Oil Change required", work_done: "Oil changed, filter replaced", bill_no: "B-998" },
        { date: "2025-08-20", wo_number: "WO-002", make_type: "Suzuki Cultus", reg_no: "LER-456", usage_type: "Shift", driver: "Bilal (NCP-105)", fault: "Brake pads worn out", work_done: "Brake pads replaced", bill_no: "B-999" },
        { date: "2025-09-05", wo_number: "WO-003", make_type: "Honda Civic", reg_no: "ABC-789", usage_type: "Entitled", driver: "Chaudhry (NCP-108)", fault: "AC Service", work_done: "Gas refill, cleaning", bill_no: "B-1005" }
    ],
    pol_soi_entries: [
        { vehicle_reg: "FAA-204", date: "2025-01-07", odometer: 30118, voucher_no: "41", qty: 20.07, amount: 5158.99 },
        { vehicle_reg: "FAA-204", date: "2025-01-10", odometer: 30524, voucher_no: "28", qty: 28, amount: 7099 },
        { vehicle_reg: "FAA-204", date: "2025-01-14", odometer: 30972, voucher_no: "32.7", qty: 32.7, amount: 8291 },
        { vehicle_reg: "FAA-204", date: "2025-01-17", odometer: 31263, voucher_no: "20.07", qty: 20.07, amount: 5158.99 },
        { vehicle_reg: "FAA-204", date: "2025-01-23", odometer: 31757, voucher_no: "38", qty: 38, amount: 9767 },
        { vehicle_reg: "FAA-204", date: "2025-01-24", odometer: 31964, voucher_no: "15.78", qty: 15.78, amount: 4056 },
        { vehicle_reg: "FAA-204", date: "2025-01-25", odometer: 32591, voucher_no: "42.44", qty: 42.44, amount: 10909 },
        { vehicle_reg: "FAA-204", date: "2025-01-31", odometer: 33177, voucher_no: "40", qty: 40, amount: 10282 },
        // Feb
        { vehicle_reg: "FAA-204", date: "2025-02-03", odometer: 33498, voucher_no: "22", qty: 22, amount: 5677.1 },
        { vehicle_reg: "FAA-204", date: "2025-02-07", odometer: 34064, voucher_no: "38.89", qty: 38.89, amount: 10035.56 },
        { vehicle_reg: "FAA-204", date: "2025-02-14", odometer: 34783, voucher_no: "16", qty: 16, amount: 4128.78 },
        { vehicle_reg: "FAA-204", date: "2025-02-19", odometer: 35287, voucher_no: "35.31", qty: 35.31, amount: 9076.78 },
        { vehicle_reg: "FAA-204", date: "2025-02-21", odometer: 35548, voucher_no: "17", qty: 17, amount: 4370.02 },
        { vehicle_reg: "FAA-204", date: "2025-02-24", odometer: 36089, voucher_no: "45.9", qty: 45.9, amount: 11799.05 },
        { vehicle_reg: "FAA-204", date: "2025-02-27", odometer: 36627, voucher_no: "38", qty: 38, amount: 9768.28 },
    ],
    pol_soi_monthly: [
        { vehicle_reg: "FAA-204", month_year: "2025-01", meter_start: 29673, meter_end: 33250, fuel_in_tank: 45, opening_balance: 40 },
        { vehicle_reg: "FAA-204", month_year: "2025-02", meter_start: 33250, meter_end: 36870, fuel_in_tank: 35 },
        { vehicle_reg: "FAA-204", month_year: "2025-03", meter_start: 36870, meter_end: 40740, fuel_in_tank: 30 },
        { vehicle_reg: "FAA-204", month_year: "2025-04", meter_start: 40740, meter_end: 44192, fuel_in_tank: 45 },
        { vehicle_reg: "FAA-204", month_year: "2025-05", meter_start: 44192, meter_end: 47034, fuel_in_tank: 40 },
        { vehicle_reg: "FAA-204", month_year: "2025-06", meter_start: 47034, meter_end: 50845, fuel_in_tank: 15 },
        { vehicle_reg: "FAA-204", month_year: "2025-07", meter_start: 50845, meter_end: 54003, fuel_in_tank: 40 },
        { vehicle_reg: "FAA-204", month_year: "2025-08", meter_start: 54003, meter_end: 57072, fuel_in_tank: 50 },
        { vehicle_reg: "FAA-204", month_year: "2025-09", meter_start: 57072, meter_end: 20914, fuel_in_tank: 50 },
        { vehicle_reg: "FAA-204", month_year: "2025-10", meter_start: 20914, meter_end: 23947, fuel_in_tank: 50 },
        { vehicle_reg: "FAA-204", month_year: "2025-11", meter_start: 23947, meter_end: 26486, fuel_in_tank: 30 },
        { vehicle_reg: "FAA-204", month_year: "2025-12", meter_start: 26486, meter_end: 29673, fuel_in_tank: 40 }
    ],
    daily_reports: [
        { date: "2025-08-01", type: "Official", vehicle_reg: "GU 455 S/Cultus", officer: "M. Nawaz", destination: "Bara Kahu", time_out: "06:20", meter_out: 414741, time_in: "06:50", meter_in: 414751, kms: 10, average: 12, liters: 0.83, driver: "Riaz Aslam", coe: "NCP Central Setup (Sec)", duty_detail: "Security Duty", fuel_type: "Petrol" },
        { date: "2025-08-01", type: "Official", vehicle_reg: "GU 455 S/Cultus", officer: "Dr. Imdad + Dr. Javed", destination: "SPD", time_out: "09:40", meter_out: 414753, time_in: "12:55", meter_in: 414814, kms: 61, average: 12, liters: 5.08, driver: "Aamir Sohail", coe: "CoE Physics", duty_detail: "Meeting", fuel_type: "Petrol" },
        { date: "2025-08-01", type: "Official", vehicle_reg: "GW 950 S/Bolan", officer: "Manzoor", destination: "SPD", time_out: "09:40", meter_out: 436711, time_in: "11:55", meter_in: 436776, kms: 65, average: 12, liters: 5.42, driver: "Usman Bashir", coe: "NCP Central Setup (HR)", duty_detail: "To Deliver urgent Official Mail/Dak", fuel_type: "Petrol" },
        { date: "2025-08-01", type: "Official", vehicle_reg: "GU 456 S/Cultus", officer: "Atta Ur Rehman", destination: "NESCOM HQ", time_out: "10:15", meter_out: 366505, time_in: "14:35", meter_in: 366569, kms: 64, average: 12, liters: 5.33, driver: "Zafar Iqbal", coe: "NCP Central Setup (CAAD)", duty_detail: "Meeting", fuel_type: "Petrol" },
        { date: "2025-08-01", type: "Official", vehicle_reg: "GK 268 T/Hiace", officer: "Ms Sara Anwar", destination: "HBL QAU", time_out: "10:45", meter_out: 79472, time_in: "11:40", meter_in: 79478, kms: 6, average: 8, liters: 0.75, driver: "M. Tufail", coe: "CoE PIAM3D", duty_detail: "Deposit of Official Cheques", fuel_type: "Diesel" },
        { date: "2025-08-01", type: "Official", vehicle_reg: "GAR 381 M/Cycle", officer: "Jamshaid Iqbal", destination: "Rawalpindi & Islamabad Area", time_out: "11:05", meter_out: 5818, time_in: "12:30", meter_in: 5931, kms: 113, average: 35, liters: 3.23, driver: "Jamshaid Iqbal", coe: "NCP Central Setup (Admin)", duty_detail: "To Deliver Dak/Mail", fuel_type: "Petrol" },
        { date: "2025-08-01", type: "Official", vehicle_reg: "GW 950 S/Bolan", officer: "Sarfraz", destination: "Bara Kahu", time_out: "11:45", meter_out: 953593, time_in: "12:30", meter_in: 953607, kms: 14, average: 12, liters: 1.17, driver: "Saqib Mehmood", coe: "NCP Central Setup (Admin)", duty_detail: "Mess Purchasing", fuel_type: "Petrol" },
        { date: "2025-08-02", type: "Official", vehicle_reg: "GU 455 S/Cultus", officer: "M. Nawaz", destination: "Bara Kahu", time_out: "08:45", meter_out: 414868, time_in: "10:10", meter_in: 414880, kms: 12, average: 12, liters: 1.00, driver: "Atta Muhammad", coe: "NCP Central Setup (Sec)", duty_detail: "Security Duty", fuel_type: "Petrol" },
        { date: "2025-08-04", type: "Official", vehicle_reg: "GAD 860 T/ALTIS", officer: "Brig Kamran Saadat", destination: "Askari 13, Adayala Road, Rawalpindi", time_out: "09:45", meter_out: 295816, time_in: "11:05", meter_in: 295886, kms: 70, average: 12, liters: 5.83, driver: "Zia Ahmad", coe: "NCP Central Setup (Admin)", duty_detail: "Pick Newly Appointed Director Admin", fuel_type: "Petrol" },
        { date: "2025-08-05", type: "Official", vehicle_reg: "GAT 985 T/Hiace", officer: "M. Saleh", destination: "G-9, Islamabad", time_out: "10:40", meter_out: 45406, time_in: "12:15", meter_in: 45430, kms: 24, average: 8, liters: 3.00, driver: "Atta Muhammad", coe: "CoE AITeC", duty_detail: "Meeting with Pvt Firm", fuel_type: "Diesel" },
        { date: "2025-08-06", type: "Official", vehicle_reg: "GAF 693 T/Revo", officer: "Jawad Ali", destination: "Site 12, Fateh Jang", time_out: "10:20", meter_out: 102364, time_in: "16:35", meter_in: 102511, kms: 147, average: 8, liters: 18.38, driver: "Usman Bashir", coe: "CoE NINVAST", duty_detail: "Official Scanning", fuel_type: "Diesel" },
        { date: "2025-08-11", type: "Official", vehicle_reg: "GK 272 T/Hiace", officer: "Kashif Sb+ Fawad + Sumaira", destination: "SPD", time_out: "10:35", meter_out: 506014, time_in: "14:20", meter_in: 506074, kms: 60, average: 8, liters: 7.50, driver: "Usman Bashir", coe: "NCP Central Setup (Fin)", duty_detail: "Meeting", fuel_type: "Diesel" },
        { date: "2025-08-14", type: "Official", vehicle_reg: "GU 455 S/Cultus", officer: "Jehangir Iqbal Awan+ Sarfraz + Atiq", destination: "Swan Garden+ Tarnol", time_out: "05:50", meter_out: 415650, time_in: "08:45", meter_in: 415766, kms: 116, average: 12, liters: 9.67, driver: "Saqib Mehmood", coe: "NCP Central Setup (Admin)", duty_detail: "Pick for Duty", fuel_type: "Petrol" },
        { date: "2025-08-18", type: "Official", vehicle_reg: "GK 268 T/Hiace", officer: "Dr. Wajid Ali Khan", destination: "Green Line Bara Kahu", time_out: "08:50", meter_out: 81276, time_in: "10:10", meter_in: 81286, kms: 10, average: 8, liters: 1.25, driver: "Aamir Soahil", coe: "CoE Physics", duty_detail: "Pick for Participants of LHC Conf", fuel_type: "Diesel" },
        { date: "2025-08-20", type: "Official", vehicle_reg: "GW 950 S/Bolan", officer: "Ch. Sajid", destination: "AWC, Taxila", time_out: "09:50", meter_out: 437965, time_in: "16:55", meter_in: 438117, kms: 152, average: 12, liters: 12.67, driver: "Riaz Aslam", coe: "NCP Central Setup (IT)", duty_detail: "Collection of IT Equipment", fuel_type: "Petrol" },
        { date: "2025-08-25", type: "Official", vehicle_reg: "GK 772 T/Corolla", officer: "Dr. Shahin Iqbal", destination: "PAEC HQ", time_out: "08:30", meter_out: 506529, time_in: "15:00", meter_in: 506555, kms: 26, average: 12, liters: 2.17, driver: "M. Javed", coe: "CoE Physics", duty_detail: "Meeting", fuel_type: "Petrol" },
        { date: "2025-08-29", type: "Official", vehicle_reg: "IDN 4409 T/Corolla", officer: "Dr. Waqar Ahmad", destination: "SPD", time_out: "06:35", meter_out: 698180, time_in: "18:00", meter_in: 698310, kms: 130, average: 12, liters: 10.83, driver: "Saqib Mehmood", coe: "CoE Physics", duty_detail: "Pick of Meeting at SPD for NCA Award", fuel_type: "Petrol" },
        { date: "2025-08-29", type: "Private", vehicle_reg: "GE 896 T/Hiace", officer: "School Duty", destination: "Islamabad Area", time_out: "06:50", meter_out: 474674, time_in: "09:05", meter_in: 474744, kms: 70, average: 8, liters: 8.75, driver: "Zafar Iqbal", coe: "NCP Central Setup (Tpt)", duty_detail: "Private", fuel_type: "Diesel" },
        { date: "2025-08-29", type: "Private", vehicle_reg: "GE 896 T/Hiace", officer: "School Duty", destination: "Islamabad Area", time_out: "11:30", meter_out: 474744, time_in: "13:30", meter_in: 474816, kms: 72, average: 8, liters: 9.00, driver: "Zafar Iqbal", coe: "NCP Central Setup (Tpt)", duty_detail: "Private", fuel_type: "Diesel" },
        { date: "2025-08-29", type: "Private", vehicle_reg: "GF 118 H/Shahzore", officer: "Siraj Ul Hassan", destination: "Islamabad Area", time_out: "17:00", meter_out: 115881, time_in: "20:50", meter_in: 115937, kms: 56, average: 8, liters: 7.00, driver: "Zia Ahmad", coe: "NCP Central Setup (Estate)", duty_detail: "Private", fuel_type: "Diesel" },
        { date: "2025-08-31", type: "Private", vehicle_reg: "GF 118 H/Shahzoe", officer: "Dr. Ishaq Ahmad", destination: "Islamabad Area", time_out: "10:40", meter_out: 115950, time_in: "13:15", meter_in: 116037, kms: 87, average: 8, liters: 10.88, driver: "Usman Bashir", coe: "DG Sectt", duty_detail: "Private", fuel_type: "Diesel" }
    ], 
    official_use: [
        { date: "2025-08-01", description: "Meeting at Ministry of Science", remarks: "Approved by DG" },
        { date: "2025-08-05", description: "Airport Drop for Guests", remarks: "Protocol Duty" }
    ], 
    private_use: [
        { sr: 1, date: "2025-08-01", name_desig: "Mr. Ali (Director)", amount: 500, reg: "FAA-204", mtr_out: 1000, mtr_in: 1050, kms: 50 },
        { sr: 2, date: "2025-08-03", name_desig: "Dr. Ahmed", amount: 1200, reg: "NCP-205", mtr_out: 3000, mtr_in: 3100, kms: 100 }
    ], 
    fuel: [], 
    school_employees: [
        { pin: "1001", name: "John Doe", org: "NCP", children_count: 2, designation: "Manager" },
        { pin: "1002", name: "Jane Smith", org: "KRL", children_count: 1, designation: "Engineer" }
    ], 
    conveyance: [
        { month: "August", name: "Ahmed Khan", days: 22, amount: 5000 },
        { month: "September", name: "Bilal", days: 20, amount: 4500 }
    ], 
    job_orders: [
        { jo_number: "JO-101", date: "2025-08-01", reg_no: "FAA-204", fault_desc: "Oil Change", work_done: "Oil Changed", bill_amount: 5000, kms_prev: 1000, kms_pres: 1050, driver_info: "Akram", make_type: "Toyota" },
        { jo_number: "JO-102", date: "2025-08-05", reg_no: "GS-325", fault_desc: "Brake Service", work_done: "Pads Replaced", bill_amount: 8000, kms_prev: 5000, kms_pres: 5100, driver_info: "Sajid", make_type: "Coaster" }
    ], 
    pol_utilized: [
        { sr: 1, type_of_veh: "Toyota Altis", officer: "DG NCP", reg_no: "FAA-204", model: "2024", fuel_type: "Petrol", jan: 100, feb: 120, limit: 1500 },
        { sr: 2, type_of_veh: "Honda Civic", officer: "Director", reg_no: "NCP-205", model: "2018", fuel_type: "Petrol", jan: 80, feb: 90, limit: 1200 }
    ], 
    pol_report: [
        { month: "July", year: "2025", ent_petrol_qty: 100, ent_petrol_exp: 28000, ent_petrol_pso: 500, shift_diesel_qty: 200, shift_diesel_exp: 58000, shift_diesel_pso: 1000 },
        { month: "August", year: "2025", ent_petrol_qty: 120, ent_petrol_exp: 33600, ent_petrol_pso: 600, shift_diesel_qty: 220, shift_diesel_exp: 63800, shift_diesel_pso: 1100 }
    ], 
    pol_prices: [
        { date: "2025-07-01", petrol: 280.50, diesel: 290.00 },
        { date: "2025-08-01", petrol: 285.00, diesel: 295.50 }
    ], 
    school_duty: [
        { date: "2025-08-01", reg: "GS-324", mtr_out: 1000, mtr_in: 1050, veh_avg: 5, fuel_price: 280, amount: 2800, kms: 50, fuel_cons: 10 },
        { date: "2025-08-02", reg: "GS-324", mtr_out: 1050, mtr_in: 1100, veh_avg: 5, fuel_price: 280, amount: 2800, kms: 50, fuel_cons: 10 }
    ]
};