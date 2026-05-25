import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const AdminCategories = () => {
    const [categories, setCategories] = useState([]);
    const [name, setName] = useState('');
    const [editing, setEditing] = useState(null);
    const [editName, setEditName] = useState('');

    const fetchCategories = async () => {
        try {
            const data = await axiosClient.get('/public/categories');
            setCategories((data && data.data) || []);
        } catch (error) {
            console.error('Lỗi lấy danh mục:', error);
            setCategories([]);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/admin/categories', { name });
            Swal.fire('Thành công', 'Đã thêm danh mục!', 'success');
            setName('');
            fetchCategories();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Thêm thất bại', 'error');
        }
    };

    const startEdit = (c) => {
        setEditing(c.id);
        setEditName(c.name);
    };

    const cancelEdit = () => {
        setEditing(null);
        setEditName('');
    };

    const submitEdit = async (id) => {
        try {
            await axiosClient.put(`/admin/categories/${id}`, { name: editName });
            Swal.fire('Thành công', 'Cập nhật danh mục!', 'success');
            cancelEdit();
            fetchCategories();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Cập nhật thất bại', 'error');
        }
    };

    const handleDelete = async (id) => {
        const confirm = await Swal.fire({
            title: 'Bạn chắc chứ?',
            text: 'Danh mục sẽ bị xóa!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Xóa'
        });
        if (confirm.isConfirmed) {
            try {
                await axiosClient.delete(`/admin/categories/${id}`);
                Swal.fire('Đã xóa', 'Danh mục đã được xóa', 'success');
                fetchCategories();
            } catch (error) {
                Swal.fire('Lỗi', 'Xóa thất bại', 'error');
            }
        }
    };

    return (
        <>
            <h1 className="h3 mb-4 text-gray-800">Quản lý Danh mục (Admin)</h1>

            <div className="row">
                <div className="col-lg-4">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3">
                            <h6 className="m-0 font-weight-bold text-primary">Thêm Danh mục</h6>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleAdd}>
                                <div className="form-group">
                                    <label>Tên danh mục</label>
                                    <input className="form-control" value={name} onChange={e => setName(e.target.value)} required />
                                </div>
                                <button className="btn btn-primary btn-block" type="submit">Thêm</button>
                            </form>
                        </div>
                    </div>
                </div>

                <div className="col-lg-8">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3">
                            <h6 className="m-0 font-weight-bold text-primary">Danh sách Danh mục</h6>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-bordered" width="100%" cellSpacing="0">
                                    <thead>
                                        <tr>
                                            <th className="text-center align-middle text-nowrap">ID</th>
                                            <th className="text-center align-middle text-nowrap">Tên</th>
                                            <th className="text-center align-middle text-nowrap">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categories.map(c => (
                                            <tr key={c.id}>
                                                <td className="text-center align-middle text-nowrap">{c.id}</td>
                                                <td className="text-center align-middle text-nowrap">
                                                    {editing === c.id ? (
                                                        <input className="form-control" value={editName} onChange={e => setEditName(e.target.value)} />
                                                    ) : (
                                                        c.name
                                                    )}
                                                </td>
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

export default AdminCategories;
