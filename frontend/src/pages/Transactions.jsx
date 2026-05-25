import { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const Transactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [formData, setFormData] = useState({
        amount: '', category_id: '1', title: '', transaction_date: ''
    });

    const user = (() => { try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch(e) { return null; } })();
    const isCustomer = user && user.role === 'Customer';

    const fetchTransactions = async () => {
        try {
            const endpoint = isCustomer ? '/transactions' : '/admin/transactions';
            const res = await axiosClient.get(endpoint);
            setTransactions(res.data || []);
        } catch (error) {
            console.error('Lỗi lấy GD:', error);
            setTransactions([]);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/transactions', formData);
            Swal.fire('Thành công', 'Đã thêm giao dịch mới!', 'success');
            setFormData({ amount: '', category_id: '1', title: '', transaction_date: '' });
            fetchTransactions();
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Thêm thất bại', 'error');
        }
    };

    const handleDelete = async (id) => {
        const confirm = await Swal.fire({
            title: 'Bạn chắc chứ?',
            text: "Dữ liệu sẽ bị xóa vĩnh viễn!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Đồng ý xóa!'
        });

        if (confirm.isConfirmed) {
            try {
                await axiosClient.delete(`/transactions/${id}`);
                Swal.fire('Đã xóa!', 'Giao dịch đã bị xóa.', 'success');
                fetchTransactions();
            } catch (error) {
                Swal.fire('Lỗi', 'Xóa thất bại', 'error');
            }
        }
    };

    return (
        <>
            <h1 className="h3 mb-4 text-gray-800">Quản lý Giao dịch</h1>
            
            <div className="row">
                {/* Nếu là Khách hàng mới hiển thị form thêm, nhân viên chỉ xem */}
                {isCustomer && (
                    <div className="col-lg-4">
                        <div className="card shadow mb-4">
                            <div className="card-header py-3">
                                <h6 className="m-0 font-weight-bold text-primary">Thêm Giao dịch Chi Tiêu</h6>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleAdd}>
                                    <div className="form-group">
                                        <label>Tên Giao Dịch (Tiêu đề)</label>
                                        <input type="text" className="form-control" name="title" required value={formData.title} onChange={handleChange} placeholder="Ví dụ: Mua sắm siêu thị..." />
                                    </div>
                                    <div className="form-group">
                                        <label>Số tiền (VNĐ)</label>
                                        <input type="number" className="form-control" name="amount" required value={formData.amount} onChange={handleChange} />
                                    </div>
                                    <div className="form-group">
                                        <label>Danh mục</label>
                                        <select className="form-control" name="category_id" value={formData.category_id} onChange={handleChange}>
                                            <option value="1">Ăn uống</option>
                                            <option value="2">Di chuyển</option>
                                            <option value="3">Mua sắm</option>
                                            <option value="4">Giải trí</option>
                                            <option value="5">Tiện ích</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Ngày</label>
                                        <input type="date" className="form-control" name="transaction_date" required value={formData.transaction_date} onChange={handleChange} />
                                    </div>
                                    <button type="submit" className="btn btn-primary btn-block">Lưu</button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Bảng Danh sách */}
                <div className="col-12">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3">
                            <h6 className="m-0 font-weight-bold text-primary">Lịch sử Giao dịch</h6>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-bordered" width="100%" cellSpacing="0">
                                    <thead>
                                        <tr>
                                            <th className="text-center align-middle text-nowrap">Ngày</th>
                                            <th className="text-center align-middle text-nowrap">Tiêu đề</th>
                                            <th className="text-center align-middle text-nowrap">Danh mục</th>
                                            <th className="text-center align-middle text-nowrap">Số tiền</th>
                                            <th className="text-center align-middle text-nowrap">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Array.isArray(transactions) && transactions.map(t => (
                                            <tr key={t.id}>
                                                <td className="text-center align-middle text-nowrap">{new Date(t.transaction_date).toLocaleDateString('vi-VN')}</td>
                                                <td className="text-center align-middle text-nowrap">{t.title}</td>
                                                <td className="text-center align-middle text-nowrap">{t.category_name}</td>
                                                <td className="text-center align-middle text-nowrap text-danger font-weight-bold">
                                                    -{Number(t.amount).toLocaleString()} đ
                                                </td>
                                                <td className="text-center align-middle text-nowrap">
                                                    {isCustomer ? (
                                                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>
                                                            <i className="fas fa-trash"></i>
                                                        </button>
                                                    ) : (
                                                        <span className="text-muted">Chỉ xem</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        {(!Array.isArray(transactions) || transactions.length === 0) && (
                                            <tr>
                                                <td colSpan="5" className="text-center">Chưa có giao dịch nào</td>
                                            </tr>
                                        )}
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

export default Transactions;
