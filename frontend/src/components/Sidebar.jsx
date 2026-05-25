import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
    const location = useLocation();

    return (
        <ul className="navbar-nav bg-gradient-primary sidebar sidebar-dark accordion" id="accordionSidebar">
            {/* Sidebar - Brand */}
            <Link className="sidebar-brand d-flex align-items-center justify-content-center" to="/dashboard">
                <div className="sidebar-brand-icon rotate-n-15">
                    <i className="fas fa-wallet"></i>
                </div>
                <div className="sidebar-brand-text mx-3">Expense <sup>App</sup></div>
            </Link>

            {/* Divider */}
            <hr className="sidebar-divider my-0" />

            {/* Nav Item - Dashboard */}
            <li className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <Link className="nav-link" to="/dashboard">
                    <i className="fas fa-fw fa-tachometer-alt"></i>
                    <span>Tổng quan (Dashboard)</span>
                </Link>
            </li>

            {/* Divider */}
            <hr className="sidebar-divider" />

            {/* Heading */}
            <div className="sidebar-heading">
                Quản lý
            </div>

            {/* Nav Item - Transactions */}
            <li className={`nav-item ${location.pathname === '/transactions' ? 'active' : ''}`}>
                <Link className="nav-link" to="/transactions">
                    <i className="fas fa-fw fa-table"></i>
                    <span>Giao dịch</span>
                </Link>
            </li>

            {/* Admin-only: Quản lý danh mục */}
            {(() => {
                try {
                    const user = JSON.parse(localStorage.getItem('user') || 'null');
                    if (user && user.role === 'Employee') {
                        return (
                            <>
                                <hr className="sidebar-divider" />
                                <li className={`nav-item ${location.pathname === '/admin/categories' ? 'active' : ''}`}>
                                    <Link className="nav-link" to="/admin/categories">
                                        <i className="fas fa-fw fa-list"></i>
                                        <span>Quản lý Danh mục</span>
                                    </Link>
                                </li>
                                <li className={`nav-item ${location.pathname === '/admin/customers' ? 'active' : ''}`}>
                                    <Link className="nav-link" to="/admin/customers">
                                        <i className="fas fa-fw fa-users"></i>
                                        <span>Quản lý Khách hàng</span>
                                    </Link>
                                </li>
                                    <li className={`nav-item ${location.pathname === '/admin/employees' ? 'active' : ''}`}>
                                        <Link className="nav-link" to="/admin/employees">
                                            <i className="fas fa-fw fa-user-tie"></i>
                                            <span>Quản lý Nhân viên</span>
                                        </Link>
                                    </li>
                                <hr className="sidebar-divider d-none d-md-block" />
                            </>
                        );
                    }
                } catch (e) {
                    return null;
                }
                return null;
            })()}

            {/* Sidebar Toggler (Sidebar) */}
            <div className="text-center d-none d-md-inline">
                <button className="rounded-circle border-0" id="sidebarToggle" onClick={() => {
                    document.body.classList.toggle('sidebar-toggled');
                    document.querySelector('.sidebar').classList.toggle('toggled');
                }}></button>
            </div>
        </ul>
    );
};

export default Sidebar;
