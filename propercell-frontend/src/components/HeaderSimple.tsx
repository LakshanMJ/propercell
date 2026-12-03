
import {
    ActionIcon,
    Avatar,
    Container,
    Divider,
    Group,
    Indicator,
    Menu,
    Text,
    useMantineColorScheme,
    useComputedColorScheme
} from '@mantine/core';

import {
    IconBell,
    IconChevronDown,
    IconLogout,
    IconSettings,
    IconUser,
    IconSun,
    IconMoon
} from '@tabler/icons-react';

import classes from './HeaderSimple.module.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

interface HeaderSimpleProps {
    sidebarWidth: number;
}

export default function HeaderSimple({ sidebarWidth }: HeaderSimpleProps) {

    const { toggleColorScheme } = useMantineColorScheme();
    const computedColorScheme = useComputedColorScheme('light');

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <header
            className={classes.header}
            style={{
                left: sidebarWidth,
                transition: 'left 200ms ease',
            }}
        >
            <Container fluid className={classes.inner}>
                <div />

                <Group gap="md">
                    <ActionIcon
                        variant="subtle"
                        color="gray"
                        size="lg"
                        onClick={toggleColorScheme}
                        aria-label="Toggle color scheme"
                    >
                        {computedColorScheme === 'dark' ? (
                            <IconSun size={22} stroke={1.5} />
                        ) : (
                            <IconMoon size={22} stroke={1.5} />
                        )}
                    </ActionIcon>

                    <Indicator color="red" size={8} offset={4}>
                        <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="lg"
                            aria-label="Notifications"
                        >
                            <IconBell size={22} stroke={1.5} />
                        </ActionIcon>
                    </Indicator>

                    <Menu shadow="md" width={220} position="bottom-end">
                        <Menu.Target>
                            <Group gap={8} style={{ cursor: 'pointer' }}>
                                <Avatar color="blue" radius="xl" size="sm">
                                    {user?.firstName?.charAt(0).toUpperCase() || '?'}
                                </Avatar>
                                {user?.fullName || 'Account'}
                                <IconChevronDown size={14} />
                            </Group>
                        </Menu.Target>

                        <Menu.Dropdown>
                            {/* <Menu.Label>Account</Menu.Label> */}
                            <Menu.Label>
                                {user?.role || 'Unknown role'}
                            </Menu.Label>
                            <Menu.Item leftSection={<IconUser size={16} />}>
                                Profile
                            </Menu.Item>

                            <Menu.Item leftSection={<IconSettings size={16} />}>
                                Account settings
                            </Menu.Item>

                            <Divider />

                            <Menu.Item
                                color="red"
                                leftSection={<IconLogout size={16} />}
                                onClick={() => {
                                    logout();
                                    navigate('/login', { replace: true });
                                }}
                            >
                                Logout
                            </Menu.Item>
                        </Menu.Dropdown>
                    </Menu>
                </Group>
            </Container>
        </header>
    );
}
