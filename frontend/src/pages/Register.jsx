import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const Register = () => {
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', email: '', password: '', phone_number: '', date_of_birth: ''
    });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value});
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await axiosClient.post('/auth/register', formData);
            Swal.fire('Thành công', 'Đăng ký thành công! Vui lòng đăng nhập.', 'success');
            navigate('/login');
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Đăng ký thất bại', 'error');
        }
    };

    return (
        <div className="container">
            <div className="card o-hidden border-0 shadow-lg my-5 mt-5">
                <div className="card-body p-0">
                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div className="p-5">
                                <div className="text-center">
                                    <h1 className="h4 text-gray-900 mb-4">Tạo Tài Khoản Khách Hàng!</h1>
                                </div>
                                <form className="user" onSubmit={handleRegister}>
                                    <div className="form-group row">
                                        <div className="col-sm-6 mb-3 mb-sm-0">
                                            <input type="text" className="form-control form-control-user" name="first_name"
                                                placeholder="Họ" value={formData.first_name} onChange={handleChange} required />
                                        </div>
                                        <div className="col-sm-6">
                                            <input type="text" className="form-control form-control-user" name="last_name"
                                                placeholder="Tên" value={formData.last_name} onChange={handleChange} required />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <input type="email" className="form-control form-control-user" name="email"
                                            placeholder="Địa chỉ Email" value={formData.email} onChange={handleChange} required />
                                    </div>
                                    <div className="form-group row">
                                        <div className="col-sm-6 mb-3 mb-sm-0">
                                            <input type="password" className="form-control form-control-user" name="password"
                                                placeholder="Mật khẩu" value={formData.password} onChange={handleChange} required />
                                        </div>
                                        <div className="col-sm-6">
                                            <input type="text" className="form-control form-control-user" name="phone_number"
                                                placeholder="Số điện thoại" value={formData.phone_number} onChange={handleChange} />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <input type="date" className="form-control form-control-user" name="date_of_birth"
                                            value={formData.date_of_birth} onChange={handleChange} />
                                    </div>
                                    <button type="submit" className="btn btn-primary btn-user btn-block">
                                        Đăng Ký Tài Khoản
                                    </button>
                                </form>
                                <hr />
                                <div className="text-center">
                                    <Link className="small" to="/login">Đã có tài khoản? Đăng nhập!</Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
