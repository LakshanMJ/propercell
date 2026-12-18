
import { useState } from 'react';

import {
  ActionIcon,
  Group,
} from '@mantine/core';

import {
  IconLayoutDashboard,
  IconPackage,
  IconBuildingWarehouse,
  IconTruck,
  IconClipboardList,
  IconUsers,
  IconSettings,
  IconShield,
  IconMenu2,
  IconPackages,
  IconArrowsExchange,
  IconShoppingCart,
  IconFileInvoice,
  IconTruckDelivery,
  IconClipboardCheck,
  IconTool
} from '@tabler/icons-react';

import { Link, Outlet, useLocation } from 'react-router-dom';

import classes from './NavbarSimple.module.css';
import HeaderSimple from '../components/HeaderSimple';
import { useAuth } from '../auth/AuthContext';
import { Image, useComputedColorScheme } from '@mantine/core';
import lightLogo from '../assets/logo_white.png';
import darkLogo from '../assets/logo_black.png';
// import logo from '../assets/logo.png';

const data = [
  { link: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard },
  { link: '/sales', label: 'Sales', icon: IconShoppingCart },
  { link: '/repair-jobs', label: 'Repair Jobs', icon: IconTool },
  { link: '/products', label: 'Products', icon: IconPackage },
  { link: '/warehouses', label: 'Warehouses', icon: IconBuildingWarehouse },
  { link: '/suppliers', label: 'Suppliers', icon: IconTruck },
  { link: '/purchase-requisitions', label: 'Purchase Requisitions', icon: IconClipboardList },
  { link: '/purchase-orders', label: 'Purchase Orders', icon: IconFileInvoice },
  { link: '/delivery-notes', label: 'Delivery Notes', icon: IconTruckDelivery },
  { link: '/goods-received-notes', label: 'Goods Received Notes', icon: IconClipboardCheck },
  { link: '/stock', label: 'Stock', icon: IconPackages },
  { link: '/stock-movements', label: 'Stock Movements', icon: IconArrowsExchange },
  { link: '/users', label: 'Users', icon: IconUsers },
  { link: '/roles', label: 'Roles', icon: IconShield },
  { link: '/settings', label: 'Settings', icon: IconSettings },
];

export default function MainLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const role = user?.role;
  const [collapsed, setCollapsed] = useState(false);

  const colorScheme = useComputedColorScheme('light');
  const currentLogo = colorScheme === 'dark' ? lightLogo : darkLogo;

  // const sidebarWidth = collapsed ? 80 : 300;
  const sidebarWidth = collapsed ? 70 : 300;

  const permissions: Record<string, string[]> = {
    '/dashboard': ['ADMIN', 'BRANCH_MANAGER', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER', 'WAREHOUSE_STAFF'],
    '/sales': ['ADMIN', 'BRANCH_MANAGER', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER', 'WAREHOUSE_STAFF'],
    '/products': ['ADMIN', 'BRANCH_MANAGER', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER', 'WAREHOUSE_STAFF'],
    '/warehouses': ['ADMIN', 'BRANCH_MANAGER', 'PURCHASING_MANAGER', 'WAREHOUSE_STAFF'],
    '/suppliers': ['ADMIN', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER'],
    '/purchase-requisitions': ['ADMIN', 'BRANCH_MANAGER', 'PURCHASING_MANAGER'],
    '/purchase-orders': ['ADMIN', 'BRANCH_MANAGER', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER'],
    '/delivery-notes': ['ADMIN', 'BRANCH_MANAGER', 'WAREHOUSE_STAFF', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER'],
    '/goods-received-notes': ['ADMIN', 'BRANCH_MANAGER', 'WAREHOUSE_STAFF', 'PURCHASING_MANAGER', 'PURCHASING_OFFICER'],
    '/stock': ['ADMIN', 'BRANCH_MANAGER'],
    '/stock-movements': ['ADMIN', 'BRANCH_MANAGER'],
    '/users': ['ADMIN', 'BRANCH_MANAGER'],
    '/roles': ['ADMIN'],
    '/repair-jobs': ['ADMIN', 'BRANCH_MANAGER', 'TECHNICIAN'],
    // '/settings': ['ADMIN'],
  };

  const visibleItems = data.filter((item) =>
    permissions[item.link]?.includes(role ?? '')
  );

  const links = visibleItems.map((item) => (
    <Link
      className={classes.link}
      data-collapsed={collapsed}
      data-active={
        location.pathname === item.link ||
        (item.link !== '/dashboard' && location.pathname.startsWith(`${item.link}/`)) ||
        undefined
      }
      to={item.link}
      key={item.label}
      title={collapsed ? item.label : undefined}
    >
      <item.icon className={classes.linkIcon} stroke={1.5} />
      <span className={classes.linkLabel} data-collapsed={collapsed}>
        {item.label}
      </span>
    </Link>
  ));

  return (
    <div style={{ minHeight: '100vh' }}>
      <HeaderSimple sidebarWidth={sidebarWidth} />

      <nav
        className={classes.navbar}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '100vh',
          width: sidebarWidth,
          zIndex: 100,
          // transition: 'width 200ms ease',
          transition: 'width 250ms cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <div className={classes.navbarMain}>
          <Group
            className={classes.header}
            justify="space-between"
            wrap="nowrap"
          >
            {/* {!collapsed && (
              <Text fw={700} size="xl" c="blue" style={{ whiteSpace: 'nowrap' }}>
                ProperCell
              </Text>
            )} */}

            {/* {!collapsed && (
              <Image
                src={logo}
                alt="ProperCell"
                h={36}
                w="auto"
                fit="contain"
              />
            )} */}

            {!collapsed && (
              <Image
                src={currentLogo}
                alt="ProperCell"
                h={36}
                w="auto"
                fit="contain"
              />
            )}

            <ActionIcon
              variant="subtle"
              color="gray"
              size="lg"
              onClick={() => setCollapsed((current) => !current)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <IconMenu2 size={22} />
            </ActionIcon>

            {/* {!collapsed && <Code fw={700}>v1.wewfef0</Code>} */}
          </Group>

          {links}
        </div>
      </nav>

      <main
        style={{
          marginLeft: sidebarWidth,
          padding: '80px var(--mantine-spacing-xl) var(--mantine-spacing-xl)',
          minHeight: '100vh',
          transition: 'margin-left 200ms ease',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
