import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [form, setForm] = useState({ full_name: '', email: '' });
    const [editing, setEditing] = useState(null);
    const [editForm, setEditForm] = useState({ full_name: '', email: '', status: 1 });

    const fetchCustomers = async () => {
        try {
            const data = await axiosClient.get('/public/customers');
            // backend returns { success: true, data: [...] }
            setCustomers((data && data.data) || []);
        } catch (error) {
            console.error('Lỗi lấy khách hàng:', error);
            setCustomers([]);
        }
    };

    useEffect(() => { fetchCustomers(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/admin/customers', form);
            Swal.fire('Thành công', 'Đã thêm khách hàng (mật khẩu mặc định khachhang123)', 'success');
            setForm({ full_name: '', email: '' });
            fetchCustomers();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Thêm thất bại', 'error');
        }
    };

    const startEdit = (c) => {
        setEditing(c.id);
        setEditForm({ full_name: c.full_name, email: c.email, status: c.status });
    };

    const cancelEdit = () => { setEditing(null); setEditForm({ full_name: '', email: '', status: 1 }); };

    const submitEdit = async (id) => {
        try {
            await axiosClient.put(`/admin/customers/${id}`, editForm);
            Swal.fire('Thành công', 'Cập nhật khách hàng', 'success');
            cancelEdit();
            fetchCustomers();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Cập nhật thất bại', 'error');
        }
    };

    const handleDelete = async (id) => {
        const confirm = await Swal.fire({ title: 'Bạn chắc chứ?', text: 'Khách hàng sẽ bị xóa!', icon: 'warning', showCancelButton: true, confirmButtonText: 'Xóa' });
        if (confirm.isConfirmed) {
            try {
                await axiosClient.delete(`/admin/customers/${id}`);
                Swal.fire('Đã xóa', 'Khách hàng đã được xóa', 'success');
                fetchCustomers();
            } catch (error) {
                Swal.fire('Lỗi', 'Xóa thất bại', 'error');
            }
        }
    };

    return (
        <>
            <h1 className="h3 mb-4 text-gray-800">Quản lý Khách hàng (Admin)</h1>
            <div className="row">
                <div className="col-lg-4">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3"><h6 className="m-0 font-weight-bold text-primary">Thêm Khách hàng</h6></div>
                        <div className="card-body">
                            <form onSubmit={handleAdd}>
                                <div className="form-group"><label>Họ tên</label>
                                    <input className="form-control" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
                                </div>
                                <div className="form-group"><label>Email</label>
                                    <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                                </div>
                                <div className="small text-muted mb-2">Mật khẩu mặc định: <strong>khachhang123</strong></div>
                                <button className="btn btn-primary btn-block" type="submit">Thêm</button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3"><h6 className="m-0 font-weight-bold text-primary">Danh sách Khách hàng</h6></div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-bordered" width="100%" cellSpacing="0">
                                    <thead>
                                        <tr>
                                            <th className="text-center align-middle text-nowrap">ID</th>
                                            <th className="text-center align-middle text-nowrap">Họ tên</th>
                                            <th className="text-center align-middle text-nowrap">Email</th>
                                            <th className="text-center align-middle text-nowrap">Trạng thái</th>
                                            <th className="text-center align-middle text-nowrap">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {customers.map(c => (
                                            <tr key={c.id}>
                                                <td className="text-center align-middle text-nowrap">{c.id}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === c.id ? <input className="form-control" value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} /> : c.full_name}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === c.id ? <input className="form-control" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} /> : c.email}</td>
                                                <td className="text-center align-middle text-nowrap">{editing === c.id ? (
                                                    <select className="form-control" value={editForm.status} onChange={e => setEditForm({ ...editForm, status: Number(e.target.value) })}>
                                                        <option value={1}>Hoạt động</option>
                                                        <option value={0}>Tạm dừng</option>
                                                    </select>
                                                ) : (c.status === 1 ? 'Hoạt động' : 'Tạm dừng')}</td>
                                                <td className="text-center align-middle text-nowrap">
                                                    {editing === c.id ? (
                                                        <>
                                                            <button className="btn btn-success btn-sm mr-2" onClick={() => submitEdit(c.id)}>Lưu</button>
                                                            <button className="btn btn-secondary btn-sm" onClick={cancelEdit}>Hủy</button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button className="btn btn-primary btn-sm mr-2" onClick={() => startEdit(c)}>Sửa</button>
                                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Xóa</button>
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

export default AdminCustomers;
