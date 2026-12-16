
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import { Container, Title, Text } from '@mantine/core';

import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import ProtectedRoute from './auth/ProtectedRoute';
import Users from './pages/Users';
import Roles from './pages/Roles';
import Warehouses from './pages/Warehouses';
import Products from './pages/Products';
import Stock from './pages/Stock';
import StockMovements from './pages/StockMovements';
import Sales from './pages/Sales';
import PurchaseRequisitions from './pages/PurchaseRequisitions';
import Suppliers from './pages/Suppliers';
import PurchaseOrders from './pages/PurchaseOrders';
import DeliveryNotes from './pages/DeliveryNotes';
import GoodsReceivedNotes from './pages/GoodsReceivedNotes';
import RepairJobs from './pages/RepairJobs';

function Dashboard() {
  return (
    <Container fluid>
      <Title order={2}>Dashboard</Title>
      <Text c="dimmed" mt="xs">
      </Text>
    </Container>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected application routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="sales" element={<Sales />} />
            <Route path="repair-jobs" element={<RepairJobs />} />
            <Route path="products" element={<Products />} />
            <Route path="warehouses" element={<Warehouses />} />
            <Route path="suppliers" element={<Suppliers />} />
            <Route path="purchase-requisitions" element={<PurchaseRequisitions />} />
            <Route path="purchase-orders" element={<PurchaseOrders />} />
            <Route path="stock" element={<Stock />} />
            <Route path="stock-movements" element={<StockMovements />} />
            <Route path="users" element={<Users />} />
            <Route path="roles" element={<Roles />} />
            <Route path="delivery-notes" element={<DeliveryNotes />} />
            <Route path="goods-received-notes" element={<GoodsReceivedNotes />} />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
