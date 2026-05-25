import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const AdminEmployees = () => {
    const [employees, setEmployees] = useState([]);
    const [positions, setPositions] = useState([]);
    const [form, setForm] = useState({ full_name: '', email: '', position_id: '2' });
    const [editing, setEditing] = useState(null);
    const [editForm, setEditForm] = useState({ full_name: '', email: '', position_id: '', status: 1 });

    const fetchEmployees = async () => {
        try {
            const data = await axiosClient.get('/employees');
            setEmployees((data && data.data) || []);
        } catch (error) {
            console.error('Lỗi lấy nhân viên:', error);
            setEmployees([]);
        }
    };

    const fetchPositions = async () => {
        try {
            const data = await axiosClient.get('/positions');
            setPositions((data && data.data) || []);
        } catch (error) {
            console.error('Lỗi lấy positions:', error);
            setPositions([]);
        }
    };

    useEffect(() => { fetchPositions(); fetchEmployees(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/employees', form);
            Swal.fire('Thành công', 'Đã thêm nhân viên!', 'success');
            setForm({ full_name: '', email: '', password: '', position_id: '2' });
            fetchEmployees();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Thêm thất bại', 'error');
        }
    };

    const startEdit = (e) => {
        setEditing(e.id);
        setEditForm({ full_name: e.full_name, email: e.email, position_id: e.position_id, status: e.status });
    };

    const cancelEdit = () => { setEditing(null); setEditForm({ full_name: '', email: '', position_id: '', status: 1 }); };

    const submitEdit = async (id) => {
        try {
            await axiosClient.put(`/employees/${id}`, editForm);
            Swal.fire('Thành công', 'Cập nhật nhân viên', 'success');
            cancelEdit();
            fetchEmployees();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Cập nhật thất bại', 'error');
        }
    };

    const handleDelete = async (id) => {
        const confirm = await Swal.fire({ title: 'Bạn chắc chứ?', text: 'Nhân viên sẽ bị xóa!', icon: 'warning', showCancelButton: true, confirmButtonText: 'Xóa' });
        if (confirm.isConfirmed) {
            try {
                await axiosClient.delete(`/employees/${id}`);
                Swal.fire('Đã xóa', 'Nhân viên đã được xóa', 'success');
                fetchEmployees();
            } catch (error) {
                Swal.fire('Lỗi', 'Xóa thất bại', 'error');
            }
        }
    };

    return (
        <>
            <h1 className="h3 mb-4 text-gray-800">Quản lý Nhân viên (Admin)</h1>
            <div className="row">
                <div className="col-lg-4">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3"><h6 className="m-0 font-weight-bold text-primary">Thêm Nhân viên</h6></div>
                        <div className="card-body">
                            <form onSubmit={handleAdd}>
                                <div className="form-group"><label>Họ tên</label>
                                    <input className="form-control" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
                                </div>
                                <div className="form-group"><label>Email</label>
                                    <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                                </div>
                                <div className="small text-muted mb-2">Mật khẩu mặc định: <strong>123456</strong></div>
                                <div className="form-group"><label>Chức vụ</label>
                                    <select className="form-control" value={form.position_id} onChange={e => setForm({ ...form, position_id: e.target.value })} required>
                                        {positions.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
                                    </select>
                                </div>
                                <button className="btn btn-primary btn-block" type="submit">Thêm</button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="col-8">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3"><h6 className="m-0 font-weight-bold text-primary">Danh sách Nhân viên</h6></div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-bordered" width="100%" cellSpacing="0">
                                    <thead>
                                        <tr>
                                            <th className="text-center align-middle text-nowrap">ID</th>
                                            <th className="text-center align-middle text-nowrap">Họ tên</th>
                                            <th className="text-center align-middle text-nowrap">Email</th>
                                            <th className="text-center align-middle text-nowrap">Chức vụ</th>
                                            <th className="text-center align-middle text-nowrap">Trạng thái</th>
                                            <th className="text-center align-middle text-nowrap">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {employees.map(emp => (
                                            <tr key={emp.id}>
                                                <td className="text-center align-middle text-nowrap">{emp.id}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === emp.id ? <input className="form-control" value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} /> : emp.full_name}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === emp.id ? <input className="form-control" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} /> : emp.email}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === emp.id ? (
                                                    <select className="form-control" value={editForm.position_id} onChange={e => setEditForm({ ...editForm, position_id: e.target.value })}>
                                                        {positions.map(p => (<option key={p.id} value={p.id}>{p.name}</option>))}
                                                    </select>
                                                ) : (emp.position_name)}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === emp.id ? (
                                                    <select className="form-control" value={editForm.status} onChange={e => setEditForm({ ...editForm, status: Number(e.target.value) })}>
                                                        <option value={1}>Hoạt động</option>
                                                        <option value={0}>Tạm dừng</option>
                                                    </select>
                                                ) : (emp.status === 1 ? 'Hoạt động' : 'Tạm dừng')}</td>
                                                <td className="text-center align-middle text-nowrap">
                                                    {editing === emp.id ? (
                                                        <>
                                                            <button className="btn btn-success btn-sm mr-2" onClick={() => submitEdit(emp.id)}>Lưu</button>
                                                            <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>Hủy</button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button className="btn btn-primary btn-sm mr-2" onClick={() => startEdit(emp)}>Sửa</button>
                                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(emp.id)}>Xóa</button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminEmployees;
