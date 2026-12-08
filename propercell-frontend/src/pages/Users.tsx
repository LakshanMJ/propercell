
import { useEffect, useState } from 'react';

import {
    Container,
    Group,
    Title,
    Text,
    Button,
    Paper,
    ActionIcon,
    Loader,
    Center,
    Badge,
    Pagination,
} from '@mantine/core';

import {
    IconPlus,
    IconEdit,
    IconTrash,
    IconUserOff,
    IconUserCheck,
} from '@tabler/icons-react';

import StockPilotTable, {
    type StockPilotColumn,
} from '../components/common/StockPilotTable';

import {
    getUsers,
    type User,
} from '../api/userService';

import UserFormModal from '../components/users/UserFormModal';
import { formatEnumLabel } from '../utils/formatEnumLabel';
import { updateUserStatus } from '../api/userService';
import ConfirmModal from '../components/common/ConfirmModal';

export default function Users() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [modalOpened, setModalOpened] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const [confirmOpened, setConfirmOpened] = useState(false);
    const [selectedStatusUser, setSelectedStatusUser] = useState<User | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);

    const fetchUsers = async (page = currentPage) => {
        try {
            setLoading(true);
            setError('');

            const response = await getUsers(
                page - 1,
                10,
                '',
                'id',
                'asc'
            );

            setUsers(response.content);
            setTotalPages(response.totalPages);
            setTotalRecords(response.totalElements);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                'Failed to load users.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(currentPage);
    }, [currentPage]);

    const handleAddUser = () => {
        setSelectedUser(null);
        setModalOpened(true);
    };

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setModalOpened(true);
    };

    const handleToggleUserStatus = (user: User) => {
        setSelectedStatusUser(user);
        setConfirmOpened(true);
    };

    const confirmToggleUserStatus = async () => {
        if (!selectedStatusUser) return;

        try {
            setStatusLoading(true);

            await updateUserStatus(
                selectedStatusUser.id,
                !selectedStatusUser.active
            );

            setConfirmOpened(false);
            setSelectedStatusUser(null);

            await fetchUsers();
        } catch (err) {
            console.error('Failed to update user status:', err);
        } finally {
            setStatusLoading(false);
        }
    };

    const handleCloseModal = () => {
        setModalOpened(false);
        setSelectedUser(null);
    };

    const columns: StockPilotColumn<User>[] = [
        {
            key: 'firstName',
            label: 'Name',
            render: (user) => (
                <Text fw={500}>
                    {user.firstName} {user.lastName}
                </Text>
            ),
            sortAccessor: (user) =>
                `${user.firstName} ${user.lastName}`,
        },
        {
            key: 'email',
            label: 'Email',
        },
        {
            key: 'roleName',
            label: 'Role',
            render: (user) => formatEnumLabel(user.roleName),
        },
        {
            key: 'warehouseName',
            label: 'Warehouse',
            render: (user) => user.warehouseName || 'All Warehouses',
        },
        {
            key: 'active',
            label: 'Status',
            render: (user) => (
                <Badge color={user.active ? 'green' : 'gray'} variant="light">
                    {user.active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            key: 'id',
            label: 'Actions',
            align: 'right',
            sortable: false,
            searchable: false,
            render: (user) => (
                <Group justify="flex-end" gap="xs">
                    <ActionIcon
                        variant="subtle"
                        color="blue"
                        onClick={() => handleEditUser(user)}
                        aria-label="Edit user"
                    >
                        <IconEdit size={16} />
                    </ActionIcon>

                    <ActionIcon
                        variant="subtle"
                        color={user.active ? 'red' : 'green'}
                        onClick={() => handleToggleUserStatus(user)}
                        aria-label={user.active ? 'Deactivate user' : 'Reactivate user'}
                    >
                        {user.active ? (
                            <IconUserOff size={16} />
                        ) : (
                            <IconUserCheck size={16} />
                        )}
                    </ActionIcon>
                </Group>
            ),
        },
    ];

    return (
        <Container fluid>
            <Group justify="space-between" mb="lg">
                <div>
                    <Title order={2}>Users</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Manage user accounts and access.
                    </Text>
                </div>

                <Button
                    leftSection={<IconPlus size={16} />}
                    onClick={handleAddUser}
                >
                    Add User
                </Button>
            </Group>

            <ConfirmModal
                opened={confirmOpened}
                title={selectedStatusUser?.active ? 'Deactivate User?' : 'Reactivate User?'}
                message={
                    `Are you sure you want to ${selectedStatusUser?.active ? 'deactivate' : 'reactivate'
                    } ${selectedStatusUser?.firstName} ${selectedStatusUser?.lastName}?`
                }
                confirmLabel={selectedStatusUser?.active ? 'Deactivate' : 'Reactivate'}
                confirmColor={selectedStatusUser?.active ? 'red' : 'green'}
                loading={statusLoading}
                onConfirm={confirmToggleUserStatus}
                onClose={() => {
                    setConfirmOpened(false);
                    setSelectedStatusUser(null);
                }}
            />

            <Paper withBorder radius="md" p="md">
                <Group justify="flex-end" mb="md">
                    <Text size="xs" c="dimmed">
                        {totalRecords} records
                    </Text>
                </Group>

                {loading ? (
                    <Center py="xl">
                        <Loader color="blue" />
                    </Center>
                ) : error ? (
                    <Center py="xl">
                        <Text c="red">{error}</Text>
                    </Center>
                ) : (
                    <>
                        <StockPilotTable
                            columns={columns}
                            data={users}
                            rowKey="id"
                        />

                        {totalPages > 1 && (
                            <Group justify="flex-end" mt="md">
                                <Pagination
                                    value={currentPage}
                                    onChange={setCurrentPage}
                                    total={totalPages}
                                />
                            </Group>
                        )}
                    </>
                )}
            </Paper>

            <UserFormModal
                opened={modalOpened}
                onClose={handleCloseModal}
                user={selectedUser}
                onSuccess={() => {
                    handleCloseModal();
                    fetchUsers();
                }}
            />
        </Container>
    );
}
