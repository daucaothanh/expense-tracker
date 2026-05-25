import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Swal from 'sweetalert2';

const Topbar = () => {
    const navigate = useNavigate();
    const userString = localStorage.getItem('user');
    let user = { first_name: 'Khách', last_name: 'Hàng' };
    try {
        if (userString && userString !== 'undefined') {
            user = JSON.parse(userString);
        }
    } catch (e) {
        console.error("Lỗi parse user:", e);
    }

    const handleLogout = async () => {
        try {
            const token = localStorage.getItem('token');
            if (token) {
                // call backend to remove token from DB
                await axiosClient.post('/auth/logout');
            }
            await Swal.fire('Đăng xuất', 'Bạn đã đăng xuất thành công', 'success');
        } catch (err) {
            console.warn('Logout request failed:', err);
            await Swal.fire('Lỗi', 'Đăng xuất thất bại', 'error');
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            const dest = (user && user.role === 'Employee') ? '/admin/login' : '/login';
            navigate(dest);
        }
    };

    return (
        <nav className="navbar navbar-expand navbar-light bg-white topbar mb-4 static-top shadow">
            {/* Sidebar Toggle (Topbar) */}
            <button id="sidebarToggleTop" className="btn btn-link d-md-none rounded-circle mr-3" onClick={() => {
                document.body.classList.toggle('sidebar-toggled');
                document.querySelector('.sidebar').classList.toggle('toggled');
            }}>
                <i className="fa fa-bars"></i>
            </button>

            {/* Topbar Navbar */}
            <ul className="navbar-nav ml-auto">
                <div className="topbar-divider d-none d-sm-block"></div>

                {/* Nav Item - User Information */}
                <li className="nav-item dropdown no-arrow">
                    <a className="nav-link dropdown-toggle" href="#" id="userDropdown" role="button"
                        data-toggle="dropdown" aria-haspopup="true" aria-expanded="false" onClick={(e) => {
                            e.preventDefault();
                            const dropdown = document.getElementById('userDropdownMenu');
                            if (dropdown) dropdown.classList.toggle('show');
                        }}>
                        <span className="mr-2 d-none d-lg-inline text-gray-600 small">
                            {user.full_name || 'Khách Hàng'}
                        </span>
                        <img className="img-profile rounded-circle"
                            src="https://startbootstrap.github.io/startbootstrap-sb-admin-2/img/undraw_profile.svg" alt="profile"/>
                    </a>
                    {/* Dropdown - User Information */}
                    <div className="dropdown-menu dropdown-menu-right shadow animated--grow-in"
                        aria-labelledby="userDropdown" id="userDropdownMenu">
                        <a className="dropdown-item" href="#" onClick={handleLogout}>
                            <i className="fas fa-sign-out-alt fa-sm fa-fw mr-2 text-gray-400"></i>
                            Đăng xuất
                        </a>
                    </div>
                </li>
            </ul>
        </nav>
    );
};

export default Topbar;
