export type Row = { id: number; [key: string]: any };
export type User = { id: number; name: string; role: string; email: string };
export type Field = {
  key: string;
  label: string;
  type: string;
  options?: string[];
  ref?: string;
  optional?: boolean;
};
export type Section = {
  key: string;
  title: string;
  singular: string;
  group: string;
  readers: string[];
  writers: string[];
  fields: Field[];
};
function f(key: string, label: string, type = 'text', optional = false): Field {
  if (type.startsWith('@')) return { key, label, type: 'select', ref: type.slice(1) };
  if (type.includes('|')) return { key, label, type: 'select', options: type.split('|') };
  return { key, label, type, optional };
}
const patient = f('patientId', 'Patient', '@patients'),
  name = f('name', 'Full name'),
  phone = f('phone', 'Phone', 'tel'),
  amount = f('amount', 'Amount (₹)', 'money');
const care = 'Patient care',
  scheduling = 'Scheduling',
  clinical = 'Clinical & pharmacy',
  admin = 'Administration';
function section(
  group: string,
  key: string,
  title: string,
  singular: string,
  write: string,
  fields: Field[],
  extra = '',
): Section {
  const writers = ['Admin', ...write.split(' ')];
  return {
    group,
    key,
    title,
    singular,
    writers,
    readers: [...writers, ...extra.split(' ')],
    fields,
  };
}
export const sections = [
  section(
    care,
    'patients',
    'Patients',
    'patient',
    'Reception Clinician',
    [
      name,
      phone,
      f('birthDate', 'Date of birth', 'date'),
      f('gender', 'Gender', 'Female|Male|Other|Prefer not to say'),
      f('address', 'Address', 'textarea', true),
    ],
    'Finance',
  ),
  section(care, 'vitals', 'History & vitals', 'vital record', 'Clinician', [
    patient,
    f('recordedAt', 'Recorded at', 'datetime-local'),
    f('pressure', 'Blood pressure (mmHg)'),
    f('pulse', 'Pulse (bpm)', 'number'),
    f('temperature', 'Temperature (°C)', 'decimal'),
    f('history', 'Medical history', 'textarea'),
  ]),
  section(scheduling, 'appointments', 'Appointments', 'appointment', 'Reception Clinician', [
    patient,
    f('doctorId', 'Doctor', '@doctors'),
    f('startsAt', 'Visit time', 'datetime-local'),
    f('status', 'Status', 'Scheduled|Completed|Cancelled'),
    f('reason', 'Reason for visit'),
  ]),
  section(
    scheduling,
    'doctors',
    'Doctors',
    'doctor',
    'Reception',
    [name, f('departmentId', 'Department', '@departments'), f('specialty', 'Specialty'), phone],
    'Clinician',
  ),
  section(
    scheduling,
    'departments',
    'Departments',
    'department',
    'Reception',
    [f('name', 'Department name')],
    'Clinician',
  ),
  section(clinical, 'consultations', 'Consultations', 'consultation', 'Clinician', [
    f('appointmentId', 'Appointment', '@appointments'),
    f('diagnosis', 'Diagnosis', 'textarea'),
    f('notes', 'Notes', 'textarea', true),
  ]),
  section(
    clinical,
    'prescriptions',
    'Prescriptions',
    'prescription',
    'Clinician',
    [
      f('consultationId', 'Consultation', '@consultations'),
      f('medicineId', 'Medicine', '@medicines'),
      f('quantity', 'Quantity', 'number'),
      f('instructions', 'Dosage & instructions', 'textarea'),
      f('dispensed', 'Dispensed', 'readonly'),
    ],
    'Pharmacy',
  ),
  section(
    clinical,
    'medicines',
    'Inventory',
    'medicine',
    'Pharmacy',
    [
      f('name', 'Medicine & strength'),
      f('stock', 'Stock', 'number'),
      f('expiry', 'Expiry date', 'date'),
    ],
    'Clinician',
  ),
  section(admin, 'staff', 'Staff & roles', 'staff member', '', [
    name,
    f('email', 'Email', 'email'),
    f('role', 'Role', 'Reception|Clinician|Pharmacy|Finance|Admin'),
    f('active', 'Active', 'checkbox'),
    f('password', 'Password (10+ characters)', 'password'),
  ]),
  section(admin, 'bills', 'Billing', 'bill', 'Finance', [
    patient,
    f('description', 'Service'),
    amount,
    f('balance', 'Balance', 'readonly'),
  ]),
  section(admin, 'payments', 'Payments', 'payment', 'Finance', [
    f('billId', 'Bill', '@bills'),
    amount,
    f('method', 'Method', 'Cash|Card|UPI|Transfer'),
    f('paidAt', 'Paid at', 'readonly'),
  ]),
];
export const groups = [care, scheduling, clinical, admin];
export function localTime(date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export function money(n: number) {
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function balance(bill: Row, payments: Row[]) {
  return (
    (Math.round(bill['amount'] * 100) -
      payments
        .filter((p) => p['billId'] === bill.id)
        .reduce((s, p) => s + Math.round(p['amount'] * 100), 0)) /
    100
  );
}

