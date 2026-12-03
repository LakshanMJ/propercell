
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Card,
    Center,
    Group,
    Loader,
    Modal,
    Pagination,
    Select,
    Stack,
    Text,
    TextInput,
    Title,
} from '@mantine/core';

import {
    IconPlus,
    IconSearch,
    IconEdit,
    IconPower,
} from '@tabler/icons-react';

import StockPilotTable, {
    type StockPilotColumn,
} from '../components/common/StockPilotTable';

import SupplierFormModal from '../components/suppliers/SupplierFormModal';

import {
    getSuppliers,
    activateSupplier,
    deactivateSupplier,
    type Supplier,
} from '../api/supplierService';

import { useAuth } from '../auth/AuthContext';

export default function Suppliers() {
    const { user } = useAuth();

    const isAdmin = user?.role === 'ADMIN';

    const [suppliers, setSuppliers] = useState<Supplier[]>([]);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState<string | null>('true');

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);

    const [refreshKey, setRefreshKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [formOpened, setFormOpened] = useState(false);
    const [selectedSupplier, setSelectedSupplier] =
        useState<Supplier | null>(null);

    const [statusModalOpened, setStatusModalOpened] = useState(false);
    const [statusTarget, setStatusTarget] = useState<Supplier | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);

    const pageSize = 10;

    // Load suppliers
    useEffect(() => {
        let active = true;

        const loadSuppliers = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await getSuppliers({
                    page: currentPage - 1,
                    size: pageSize,
                    sortBy: 'name',
                    direction: 'asc',
                    ...(search.trim() && {
                        search: search.trim(),
                    }),
                    ...(statusFilter !== null && statusFilter !== 'all' && {
                        active: statusFilter === 'true',
                    }),
                });

                if (!active) return;

                setSuppliers(response.content);
                setTotalPages(response.totalPages);
                setTotalRecords(response.totalElements);
            } catch (err) {
                console.error('Failed to load suppliers:', err);

                if (active) {
                    setError('Unable to load suppliers. Please try again.');
                    setSuppliers([]);
                    setTotalPages(0);
                    setTotalRecords(0);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadSuppliers();

        return () => {
            active = false;
        };
    }, [currentPage, search, statusFilter, refreshKey]);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (value: string | null) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    const handleAddSupplier = () => {
        setSelectedSupplier(null);
        setFormOpened(true);
    };

    const handleEditSupplier = (supplier: Supplier) => {
        setSelectedSupplier(supplier);
        setFormOpened(true);
    };

    const handleSupplierSaved = () => {
        setCurrentPage(1);
        setRefreshKey((current) => current + 1);
    };

    const handleStatusAction = (supplier: Supplier) => {
        setStatusTarget(supplier);
        setStatusModalOpened(true);
    };

    const confirmStatusAction = async () => {
        if (!statusTarget) return;

        setStatusLoading(true);
        setError(null);

        try {
            if (statusTarget.active) {
                await deactivateSupplier(statusTarget.id);
            } else {
                await activateSupplier(statusTarget.id);
            }

            setStatusModalOpened(false);
            setStatusTarget(null);
            setRefreshKey((current) => current + 1);
        } catch (err: any) {
            console.error('Failed to update supplier status:', err);

            setError(
                err.response?.data?.message ||
                'Unable to update supplier status.'
            );

            setStatusModalOpened(false);
        } finally {
            setStatusLoading(false);
        }
    };

    const columns: StockPilotColumn<Supplier>[] = [
        {
            key: 'name',
            label: 'Supplier',
            render: (row) => (
                <Stack gap={2}>
                    <Text size="sm" fw={600}>
                        {row.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                        {row.contactPerson || 'No contact person'}
                    </Text>
                </Stack>
            ),
        },
        {
            key: 'email',
            label: 'Email',
        },
        {
            key: 'phone',
            label: 'Phone',
            render: (row) => row.phone || '—',
        },
        {
            key: 'address',
            label: 'Address',
            render: (row) => (
                <Text size="sm" lineClamp={1} maw={220}>
                    {row.address || '—'}
                </Text>
            ),
        },
        {
            key: 'active',
            label: 'Status',
            render: (row) => (
                <Badge
                    color={row.active ? 'green' : 'gray'}
                    variant="light"
                >
                    {row.active ? 'Active' : 'Inactive'}
                </Badge>
            ),
        },
        {
            key: 'id',
            label: 'Actions',
            sortable: false,
            searchable: false,
            render: (row) =>
                isAdmin ? (
                    <Group gap="xs" wrap="nowrap">
                        <Button
                            variant="subtle"
                            color="blue"
                            size="xs"
                            leftSection={<IconEdit size={14} />}
                            onClick={() => handleEditSupplier(row)}
                        >
                            Edit
                        </Button>

                        <Button
                            variant="subtle"
                            color={row.active ? 'red' : 'green'}
                            size="xs"
                            leftSection={<IconPower size={14} />}
                            onClick={() => handleStatusAction(row)}
                        >
                            {row.active ? 'Deactivate' : 'Activate'}
                        </Button>
                    </Group>
                ) : (
                    <Text size="xs" c="dimmed">
                        View only
                    </Text>
                ),
        },
    ];

    return (
        <Stack gap="lg">
            <Group justify="space-between" align="center">
                <div>
                    <Title order={2}>Suppliers</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Manage supplier information and contact details.
                    </Text>
                </div>

                {isAdmin && (
                    <Button
                        color="blue"
                        leftSection={<IconPlus size={16} />}
                        onClick={handleAddSupplier}
                    >
                        Add Supplier
                    </Button>
                )}
            </Group>

            <Card withBorder radius="md" padding="lg">
                <Stack gap="md">
                    <Group justify="space-between">
                        <Title order={4}>Supplier Directory</Title>

                        <Text size="xs" c="dimmed">
                            {totalRecords} records
                        </Text>
                    </Group>

                    <Group align="end" grow>
                        <div>
                            <Text size="sm" fw={500} mb={5}>
                                Search
                            </Text>
                            <TextInput
                                placeholder="Search supplier name or email..."
                                leftSection={<IconSearch size={16} />}
                                value={search}
                                onChange={(event) =>
                                    handleSearchChange(
                                        event.currentTarget.value
                                    )
                                }
                            />
                        </div>

                        <div>
                            <Text size="sm" fw={500} mb={5}>
                                Supplier Status
                            </Text>
                            <Select
                                value={statusFilter}
                                onChange={handleStatusFilterChange}
                                data={[
                                    { value: 'true', label: 'Active' },
                                    { value: 'false', label: 'Inactive' },
                                    { value: 'all', label: 'All Suppliers' },
                                ]}
                            />
                        </div>
                    </Group>

                    {error && (
                        <Alert color="red" title="Suppliers error">
                            {error}
                        </Alert>
                    )}

                    {loading ? (
                        <Center py="xl">
                            <Loader color="blue" />
                        </Center>
                    ) : (
                        <>
                            <StockPilotTable
                                columns={columns}
                                data={suppliers}
                                rowKey="id"
                                minWidth={1000}
                                enableSearch={false}
                                enableSorting={false}
                            />

                            {totalPages > 1 && (
                                <Group justify="flex-end">
                                    <Pagination
                                        value={currentPage}
                                        onChange={setCurrentPage}
                                        total={totalPages}
                                    />
                                </Group>
                            )}
                        </>
                    )}
                </Stack>
            </Card>

            <SupplierFormModal
                opened={formOpened}
                onClose={() => {
                    setFormOpened(false);
                    setSelectedSupplier(null);
                }}
                onSaved={handleSupplierSaved}
                supplier={selectedSupplier}
            />

            <Modal
                opened={statusModalOpened}
                onClose={() => setStatusModalOpened(false)}
                title={
                    statusTarget?.active
                        ? 'Deactivate Supplier'
                        : 'Activate Supplier'
                }
                centered
                size="sm"
            >
                <Stack gap="md">
                    <Text size="sm">
                        {statusTarget?.active
                            ? `Are you sure you want to deactivate ${statusTarget.name}? This supplier will no longer be available for new purchase orders.`
                            : `Are you sure you want to reactivate ${statusTarget?.name}?`}
                    </Text>

                    <Group justify="flex-end">
                        <Button
                            variant="default"
                            onClick={() => setStatusModalOpened(false)}
                            disabled={statusLoading}
                        >
                            Cancel
                        </Button>

                        <Button
                            color={statusTarget?.active ? 'red' : 'green'}
                            loading={statusLoading}
                            onClick={confirmStatusAction}
                        >
                            {statusTarget?.active
                                ? 'Deactivate'
                                : 'Activate'}
                        </Button>
                    </Group>
                </Stack>
            </Modal>
        </Stack>
    );
}
