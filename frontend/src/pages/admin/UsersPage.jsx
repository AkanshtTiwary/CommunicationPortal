import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUsers, createUser, updateUser, deleteUser } from '../../api/admin';
import { Plus, Search, Edit2, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Modal from '../../components/ui/Modal';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function UsersPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['users', { search, role: roleFilter, page }],
    queryFn: () => getUsers({ search, role: roleFilter, page }),
  });

  const createM = useMutation({ mutationFn: createUser, onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('User created'); setModalOpen(false); } });
  const updateM = useMutation({ mutationFn: ({ id, d }) => updateUser(id, d), onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('User updated'); setModalOpen(false); setEditUser(null); } });
  const deleteM = useMutation({ mutationFn: deleteUser, onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('User deactivated'); setDeleteTarget(null); } });

  const users = data?.users || [];
  const meta = data?.meta || {};
  const roleBadge = (r) => ({ admin: 'danger', teacher: 'primary', parent: 'success' }[r] || 'default');

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">User Management</h1>
          <p className="text-surface-500 mt-1">Manage teachers, parents, and administrators</p>
        </div>
        <Button onClick={() => { setEditUser(null); setModalOpen(true); }}><Plus className="w-4 h-4" /> Add User</Button>
      </div>

      <Card>
        <Card.Body className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1"><Input placeholder="Search by name or email..." icon={Search} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} /></div>
          <Select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} options={[{ value: '', label: 'All Roles' }, { value: 'admin', label: 'Admin' }, { value: 'teacher', label: 'Teacher' }, { value: 'parent', label: 'Parent' }]} />
        </Card.Body>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-surface-200 bg-surface-50">
              <th className="px-6 py-3 text-left font-medium text-surface-500">Name</th>
              <th className="px-6 py-3 text-left font-medium text-surface-500">Email</th>
              <th className="px-6 py-3 text-left font-medium text-surface-500">Role</th>
              <th className="px-6 py-3 text-left font-medium text-surface-500">Status</th>
              <th className="px-6 py-3 text-right font-medium text-surface-500">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-surface-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-surface-50 transition-colors">
                  <td className="px-6 py-4"><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-semibold">{u.name?.charAt(0)?.toUpperCase()}</div><span className="font-medium">{u.name}</span></div></td>
                  <td className="px-6 py-4 text-surface-600">{u.email}</td>
                  <td className="px-6 py-4"><Badge variant={roleBadge(u.role)}>{u.role}</Badge></td>
                  <td className="px-6 py-4"><Badge variant={u.is_active ? 'success' : 'danger'}>{u.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-6 py-4 text-right"><div className="flex items-center justify-end gap-1">
                    <button onClick={() => { setEditUser(u); setModalOpen(true); }} className="p-1.5 rounded-lg hover:bg-surface-100 text-surface-400 hover:text-primary-600 cursor-pointer"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteTarget(u)} className="p-1.5 rounded-lg hover:bg-danger-50 text-surface-400 hover:text-danger-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && !isLoading && <EmptyState title="No users found" description="Try adjusting your search or filters." />}
        </div>
        {meta.last_page > 1 && <Card.Footer className="flex items-center justify-between">
          <p className="text-sm text-surface-500">Page {meta.current_page} of {meta.last_page}</p>
          <div className="flex gap-2"><Button variant="secondary" size="sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</Button><Button variant="secondary" size="sm" disabled={page>=meta.last_page} onClick={()=>setPage(p=>p+1)}>Next</Button></div>
        </Card.Footer>}
      </Card>

      <UserFormModal isOpen={modalOpen} onClose={() => { setModalOpen(false); setEditUser(null); }} user={editUser}
        onSubmit={(d) => editUser ? updateM.mutate({ id: editUser.id, d }) : createM.mutate(d)}
        loading={createM.isPending || updateM.isPending} />
      <ConfirmDialog isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteM.mutate(deleteTarget.id)} title="Deactivate User"
        message={`Deactivate ${deleteTarget?.name}?`} confirmLabel="Deactivate" loading={deleteM.isPending} />
    </div>
  );
}

function UserFormModal({ isOpen, onClose, user, onSubmit, loading }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({ defaultValues: user || {} });
  React.useEffect(() => { reset(user || { name:'', email:'', password:'', role:'teacher', phone:'', is_active:true }); }, [user, reset]);
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={user ? 'Edit User' : 'Add New User'}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Name" {...register('name', { required: 'Required' })} error={errors.name?.message} />
        <Input label="Email" type="email" {...register('email', { required: 'Required' })} error={errors.email?.message} />
        {!user && <Input label="Password" type="password" {...register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 chars' } })} error={errors.password?.message} />}
        <Select label="Role" {...register('role')} options={[{ value:'admin', label:'Admin' }, { value:'teacher', label:'Teacher' }, { value:'parent', label:'Parent' }]} />
        <Input label="Phone" {...register('phone')} />
        <div className="flex justify-end gap-3 pt-4"><Button type="button" variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" loading={loading}>{user ? 'Update' : 'Create'}</Button></div>
      </form>
    </Modal>
  );
}
