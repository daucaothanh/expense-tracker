import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const MainLayout = () => {
    const token = localStorage.getItem('token');
    
    // Nếu chưa đăng nhập, chuyển hướng về login
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div id="wrapper">
            <Sidebar />
            <div id="content-wrapper" className="d-flex flex-column">
                <div id="content">
                    <Topbar />
                    <div className="container-fluid">
                        {/* Đây là nơi nội dung các trang con (Dashboard, Transactions) sẽ hiển thị */}
                        <Outlet />
                    </div>
                </div>
                <footer className="sticky-footer bg-white mt-4">
                    <div className="container my-auto">
                        <div className="copyright text-center my-auto">
                            <span>Bản quyền &copy; Expense Tracker 2026</span>
                        </div>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default MainLayout;
