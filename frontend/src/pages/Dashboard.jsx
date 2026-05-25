import { useState, useEffect } from 'react';
import Card from '../components/Card';
import axiosClient from '../api/axiosClient';
import { Doughnut, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const res = await axiosClient.get('/transactions/summary');
                // axiosClient trả về response.data, nên res lúc này là { success, summary: {...} }
                setSummary(res.summary);
            } catch (error) {
                console.error('Lỗi khi lấy dữ liệu tổng quan:', error);
            }
        };
        const fetchTransactions = async () => {
            try {
                const res = await axiosClient.get('/transactions');
                // res là { success, data: [...] }
                setTransactions(res.data || []);
            } catch (error) {
                console.error('Lỗi khi lấy danh sách giao dịch:', error);
                setTransactions([]);
            }
        };
        fetchSummary();
        fetchTransactions();
    }, []);

    // Tính toán dữ liệu cho biểu đồ tròn (Doughnut) - Dựa vào chi tiêu theo Category
    const categoryData = {};
    let totalExpense = 0;
    
    if (Array.isArray(transactions)) {
        transactions.forEach(t => {
            // Trong DB hiện tại không có cột type, mọi giao dịch được tính là chi tiêu
            categoryData[t.category_name || 'Khác'] = (categoryData[t.category_name || 'Khác'] || 0) + parseFloat(t.amount || 0);
            totalExpense += parseFloat(t.amount || 0);
        });
    }

    const pieChartData = {
        labels: Object.keys(categoryData),
        datasets: [{
            data: Object.values(categoryData),
            backgroundColor: ['#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b', '#858796'],
            hoverBackgroundColor: ['#2e59d9', '#17a673', '#2c9faf', '#dda20a', '#be2617', '#60616f'],
            hoverBorderColor: "rgba(234, 236, 244, 1)",
        }],
    };

    return (
        <>
            <div className="d-sm-flex align-items-center justify-content-between mb-4">
                <h1 className="h3 mb-0 text-gray-800">Tổng quan Giao dịch</h1>
            </div>

            <div className="row">
                <Card title="Tổng Chi Tiêu (Tháng này)" value={summary ? `${Number(summary.total_month).toLocaleString()} đ` : '0 đ'} icon="fa-calendar" color="primary" />
                <Card title="Tổng Chi Tiêu (Tất cả)" value={`${Number(totalExpense).toLocaleString()} đ`} icon="fa-arrow-down" color="danger" />
                <Card title="Số Lượng Giao Dịch" value={Array.isArray(transactions) ? transactions.length : 0} icon="fa-clipboard-list" color="info" />
            </div>

            <div className="row">
                {/* Pie Chart */}
                <div className="col-xl-6 col-lg-6">
                    <div className="card shadow mb-4">
                        <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between">
                            <h6 className="m-0 font-weight-bold text-primary">Chi tiêu theo danh mục</h6>
                        </div>
                        <div className="card-body">
                            <div className="chart-pie pt-4 pb-2" style={{ height: '300px' }}>
                                {Object.keys(categoryData).length > 0 ? (
                                    <Doughnut data={pieChartData} options={{ maintainAspectRatio: false, cutout: '70%' }} />
                                ) : (
                                    <div className="text-center text-gray-500 mt-5">Chưa có dữ liệu chi tiêu</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
