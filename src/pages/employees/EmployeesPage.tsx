import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Table, TableColumn } from '@shared/components/ui/Table';
import { Pagination } from '@shared/components/ui/Pagination';
import { Modal } from '@shared/components/ui/Modal';
import { EmployeeForm } from '@features/employees/EmployeeForm';
import type { Employee, PaginationMeta } from '@shared/types';
import { formatCurrency, formatDate } from '@shared/utils/format';

const PAGE_SIZE = 10;

const INITIAL_EMPLOYEES: Employee[] = [
  { id: '1', fullName: 'Abdullayev Sardor', position: 'Operator', department: 'Ombor', phone: '+998901234567', pinfl: '31005920900021', passportSeries: 'AA', passportNumber: '1234567', address: "Toshkent sh., Chilonzor t., 5-uy", salary: 2500000, salaryType: 'fixed', hireDate: '2024-01-15', status: 'active' },
  { id: '2', fullName: 'Karimova Dilnoza', position: 'Buxgalter', department: 'Moliya', phone: '+998901234568', pinfl: '42106931800042', passportSeries: 'AB', passportNumber: '2345678', address: "Toshkent sh., Yunusobod t., 12-uy", salary: 3000000, salaryType: 'fixed', hireDate: '2023-06-01', status: 'active' },
  { id: '3', fullName: 'Usmonov Bobur', position: 'Omborchi', department: 'Ombor', phone: '+998901234569', pinfl: '53207842700063', passportSeries: 'AC', passportNumber: '3456789', address: "Toshkent v., Zangiota t., Yangi hayot MFY", salary: 1800000, salaryType: 'fixed', hireDate: '2024-03-01', status: 'active' },
  { id: '4', fullName: 'Normatova Kamola', position: 'Sotuvchi', department: 'Sotuv', phone: '+998901234570', pinfl: '64308953600084', passportSeries: 'AD', passportNumber: '4567890', address: "Toshkent sh., Mirzo Ulugbek t., 8-uy", salary: 1500000, salaryType: 'percent', hireDate: '2024-05-15', status: 'on_leave' },
  { id: '5', fullName: 'Toshmatov Anvar', position: 'Haydovchi', department: 'Logistika', phone: '+998901234571', pinfl: '75409064500095', passportSeries: 'AE', passportNumber: '5678901', address: "Toshkent v., Qibray t., Eski shahar ko'chasi", salary: 2000000, salaryType: 'fixed', hireDate: '2023-09-01', status: 'inactive' },
];

const statusConfig = {
  active:   { label: 'Faol',    cls: 'text-success' },
  inactive: { label: 'Nofaol', cls: 'text-danger' },
  on_leave: { label: "Ta'tilda", cls: 'text-warning' },
};

const salaryTypeLabels: Record<string, string> = { fixed: 'Belgilangan', hourly: 'Soatbay', percent: 'Foizli' };

export function EmployeesPage() {
  const { t } = useTranslation();
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filtered = employees.filter(
    (e) =>
      e.fullName.toLowerCase().includes(search.toLowerCase()) ||
      e.position.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase()),
  );

  const activeCount   = employees.filter(e => e.status === 'active').length;
  const onLeaveCount  = employees.filter(e => e.status === 'on_leave').length;
  const inactiveCount = employees.filter(e => e.status === 'inactive').length;
  const activeSalary  = employees.filter(e => e.status === 'active').reduce((s, e) => s + e.salary, 0);

  const totalSalary = filtered.reduce((s, e) => s + e.salary, 0);
  const activeFiltered = filtered.filter(e => e.status === 'active').length;

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const meta: PaginationMeta = { page, limit: PAGE_SIZE, total: filtered.length, totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) };

  const columns: TableColumn<Employee>[] = [
    {
      key: '__num',
      title: '#',
      width: '44px',
      render: (_, __, index) => (
        <span className="text-xs theme-text-muted">{(page - 1) * PAGE_SIZE + index + 1}</span>
      ),
    },
    {
      key: 'fullName',
      title: t('employees.fullName'),
      render: (_, row) => (
        <div>
          <p className="font-medium theme-text text-sm">{row.fullName}</p>
          {row.pinfl && <p className="text-xs font-mono theme-text-muted mt-0.5">PINFL: {row.pinfl}</p>}
        </div>
      ),
    },
    {
      key: 'position',
      title: t('employees.position'),
      render: (_, row) => <span className="theme-text-secondary text-sm">{row.position}</span>,
    },
    {
      key: 'department',
      title: t('employees.department'),
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{row.department}</span>,
    },
    {
      key: 'phone',
      title: t('common.phone'),
      className: 'hidden sm:table-cell',
      render: (_, row) => <span className="text-sm theme-text-muted">{row.phone}</span>,
    },
    {
      key: 'salary',
      title: t('employees.salary'),
      align: 'right',
      render: (_, row) => (
        <div className="text-right">
          <span className="text-success font-semibold">{formatCurrency(row.salary)}</span>
          <span className="block text-xs theme-text-muted">{salaryTypeLabels[row.salaryType]}</span>
        </div>
      ),
    },
    {
      key: 'hireDate',
      title: t('employees.hireDate'),
      className: 'hidden md:table-cell',
      render: (_, row) => <span className="theme-text-muted text-sm">{formatDate(row.hireDate)}</span>,
    },
    {
      key: 'status',
      title: t('common.status'),
      render: (_, row) => {
        const cfg = statusConfig[row.status];
        return <span className={clsx('text-sm font-medium', cfg.cls)}>{cfg.label}</span>;
      },
    },
    {
      key: 'actions',
      title: '',
      width: '90px',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setEditingEmployee(row); setIsModalOpen(true); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-brand-400 hover:bg-brand-600/10 transition-colors"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setDeletingId(row.id); }}
            className="p-1.5 rounded-lg theme-text-muted hover:text-danger hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  const summaryRow = {
    __num: '',
    fullName: <span className="text-xs font-bold theme-text-muted uppercase tracking-wider">Jami: {filtered.length} ta xodim</span>,
    position: '',
    department: <span className="text-xs theme-text-muted">{activeFiltered} ta faol</span>,
    phone: '',
    salary: (
      <div className="text-right">
        <span className="text-success font-bold">{formatCurrency(totalSalary)}</span>
      </div>
    ),
    hireDate: '',
    status: '',
    actions: '',
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold theme-text">{t('employees.title')}</h1>
          <p className="text-sm theme-text-muted mt-0.5">{employees.length} ta xodim</p>
        </div>
        <Button leftIcon={<Plus size={16} />} onClick={() => { setEditingEmployee(null); setIsModalOpen(true); }}>
          {t('employees.addEmployee')}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted mb-1">Jami xodimlar</p>
          <p className="text-2xl font-bold theme-text">{employees.length}</p>
          <p className="text-xs theme-text-muted mt-1">{formatCurrency(employees.reduce((s,e)=>s+e.salary,0))} jami ish haqi</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted mb-1">Faol</p>
          <p className="text-2xl font-bold text-success">{activeCount}</p>
          <p className="text-xs theme-text-muted mt-1">{formatCurrency(activeSalary)} ish haqi</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted mb-1">Ta'tilda</p>
          <p className="text-2xl font-bold text-warning">{onLeaveCount}</p>
        </div>
        <div className="theme-bg-card border border-[var(--border)] rounded-xl p-4">
          <p className="text-xs theme-text-muted mb-1">Nofaol</p>
          <p className="text-2xl font-bold text-danger">{inactiveCount}</p>
        </div>
      </div>

      {/* Search */}
      <Input
        placeholder="Xodim qidirish..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<Search size={15} />}
        containerClassName="max-w-sm"
      />

      {/* Table */}
      <div className="theme-bg-card border border-[var(--border)] rounded-2xl overflow-hidden">
        <Table
          columns={columns}
          data={paginated}
          rowKey="id"
          summaryRow={summaryRow}
          summaryRowTitles={{ fullName: `Jami: ${filtered.length} ta xodim` }}
        />
        <Pagination meta={meta} onPageChange={p => setPage(p)} />
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingEmployee(null); }}
        title={editingEmployee ? t('employees.editEmployee') : t('employees.addEmployee')}
        size="md"
      >
        <EmployeeForm
          employee={editingEmployee}
          onSave={(data) => {
            if (editingEmployee) {
              setEmployees(prev => prev.map(e => e.id === editingEmployee.id ? { ...e, ...data } : e));
              toast.success('Xodim yangilandi');
            } else {
              setEmployees(prev => [...prev, { id: String(Date.now()), hireDate: new Date().toISOString().split('T')[0], ...data } as Employee]);
              toast.success("Xodim qo'shildi");
            }
            setIsModalOpen(false);
            setEditingEmployee(null);
          }}
          onCancel={() => { setIsModalOpen(false); setEditingEmployee(null); }}
        />
      </Modal>

      {/* Delete modal */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Xodimni o'chirish"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeletingId(null)}>{t('common.cancel')}</Button>
            <Button variant="danger" onClick={() => { setEmployees(prev => prev.filter(e => e.id !== deletingId)); toast.success("Xodim o'chirildi"); setDeletingId(null); }}>
              {t('common.delete')}
            </Button>
          </>
        }
      >
        <p className="theme-text-secondary text-sm">Xodimni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.</p>
      </Modal>
    </div>
  );
}
