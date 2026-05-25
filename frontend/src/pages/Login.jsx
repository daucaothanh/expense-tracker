import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axiosClient.post('/auth/login/customer', { email, password });
            if (res.token) {
                localStorage.setItem('token', res.token);
                localStorage.setItem('user', JSON.stringify(res.user));
                Swal.fire('Thành công', 'Đăng nhập thành công!', 'success');
                navigate('/dashboard');
            }
        } catch (error) {
            Swal.fire('Lỗi', error.response?.data?.message || 'Đăng nhập thất bại', 'error');
        }
    };

    return (
        <div className="container">
            <div className="row justify-content-center mt-5">
                <div className="col-xl-6 col-lg-8 col-md-9">
                    <div className="card o-hidden border-0 shadow-lg my-5">
                        <div className="card-body p-0">
                            <div className="row">
                                <div className="col-lg-12">
                                    <div className="p-5">
                                        <div className="text-center">
                                            <h1 className="h4 text-gray-900 mb-4">Chào mừng trở lại!</h1>
                                        </div>
                                        <form className="user" onSubmit={handleLogin}>
                                            <div className="form-group">
                                                <input type="email" className="form-control form-control-user"
                                                    placeholder="Nhập địa chỉ Email..." value={email} onChange={e => setEmail(e.target.value)} required />
                                            </div>
                                            <div className="form-group">
                                                <input type="password" className="form-control form-control-user"
                                                    placeholder="Mật khẩu" value={password} onChange={e => setPassword(e.target.value)} required />
                                            </div>
                                            <button type="submit" className="btn btn-primary btn-user btn-block">
                                                Đăng Nhập
                                            </button>
                                        </form>
                                        <hr />
                                        <div className="text-center">
                                            <Link className="small" to="/register">Tạo tài khoản mới!</Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
