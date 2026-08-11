import HomePage from './pages/HomePage';
import CustomerPage from './pages/CustomerPage';
import CustomerStatusPage from './pages/CustomerStatusPage';
import StaffDashboard from './pages/StaffDashboard';

export default function App() {
  const path = window.location.pathname;
  if (path === '/') return <HomePage />;
  if (path === '/customer') return <CustomerPage />;
  if (path === '/staff') return <StaffDashboard />;
  if (path.startsWith('/status/')) return <CustomerStatusPage customerId={path.split('/')[2]} />;
  return <HomePage />;
}
