
import { useEffect, useState } from 'react';
import {
    Badge,
    Button,
    Container,
    Group,
    Loader,
    Center,
    Paper,
    Stack,
    Text,
    Title,
    ActionIcon,
    Tooltip,
} from '@mantine/core';

import {
    IconPlus,
    IconEdit,
    IconBuildingWarehouse,
    IconBan,
    IconCheck,
} from '@tabler/icons-react';

import {
    getWarehouses,
    activateWarehouse,
    deactivateWarehouse,
} from '../api/warehouseService';

import type { Warehouse } from '../api/warehouseService';

import StockPilotTable from '../components/common/StockPilotTable';
import type { StockPilotColumn } from '../components/common/StockPilotTable';

import WarehouseFormModal from '../components/warehouses/WarehouseFormModal';
import ConfirmModal from '../components/common/ConfirmModal';

const Warehouses = () => {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [loading, setLoading] = useState(true);

    const [modalOpened, setModalOpened] = useState(false);
    const [selectedWarehouse, setSelectedWarehouse] =
        useState<Warehouse | null>(null);

    const [confirmOpened, setConfirmOpened] = useState(false);
    const [selectedStatusWarehouse, setSelectedStatusWarehouse] =
        useState<Warehouse | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const [statusError, setStatusError] = useState<string | null>(null);

    const fetchWarehouses = async () => {
        try {
            setLoading(true);
            const data = await getWarehouses();
            setWarehouses(data);
        } catch (error) {
            console.error('Failed to fetch warehouses:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const handleAddWarehouse = () => {
        setSelectedWarehouse(null);
        setModalOpened(true);
    };

    const handleEditWarehouse = (warehouse: Warehouse) => {
        setSelectedWarehouse(warehouse);
        setModalOpened(true);
    };

    const handleToggleStatus = (warehouse: Warehouse) => {
        setSelectedStatusWarehouse(warehouse);
        setStatusError(null);
        setConfirmOpened(true);
    };

    const confirmToggleWarehouseStatus = async () => {
        if (!selectedStatusWarehouse) return;

        try {
            setStatusLoading(true);
            setStatusError(null);

            if (selectedStatusWarehouse.active) {
                await deactivateWarehouse(selectedStatusWarehouse.id);
            } else {
                await activateWarehouse(selectedStatusWarehouse.id);
            }

            setConfirmOpened(false);
            setSelectedStatusWarehouse(null);

            await fetchWarehouses();
        } catch (err: any) {
            const message =
                err.response?.data?.detail ||
                err.response?.data?.message ||
                err.response?.data?.title ||
                'Failed to update warehouse status.';

            setStatusError(message);
        } finally {
            setStatusLoading(false);
        }
    };

    const columns: StockPilotColumn<Warehouse>[] = [
        {
            key: 'name',
            label: 'Warehouse',
            render: (warehouse) => (
                <Group gap="sm">
                    <IconBuildingWarehouse size={20} color="gray" />
                    <Text fw={500}>{warehouse.name}</Text>
                </Group>
            ),
        },
        {
            key: 'location',
            label: 'Location',
            render: (warehouse) => (
                <Text size="sm">{warehouse.location || '—'}</Text>
            ),
        },
        {
            key: 'description',
            label: 'Description',
            render: (warehouse) => (
                <Text size="sm" c="dimmed" lineClamp={1}>
                    {warehouse.description || '—'}
                </Text>
            ),
        },
        {
            key: 'active',
            label: 'Status',
            render: (warehouse) => (
                <Badge
                    color={warehouse.active ? 'green' : 'gray'}
                    variant="light"
                >
                    {warehouse.active ? 'Active' : 'Inactive'}
                </Badge>
            ),
            sortAccessor: (warehouse) =>
                warehouse.active ? 'Active' : 'Inactive',
        },
        {
            key: 'id',
            label: 'Actions',
            sortable: false,
            searchable: false,
            align: 'right',
            render: (warehouse) => (
                <Group gap={6} justify="flex-end">
                    <Tooltip label="Edit warehouse">
                        <ActionIcon
                            variant="subtle"
                            color="blue"
                            onClick={() => handleEditWarehouse(warehouse)}
                        >
                            <IconEdit size={17} />
                        </ActionIcon>
                    </Tooltip>

                    <Tooltip
                        label={
                            warehouse.active
                                ? 'Deactivate warehouse'
                                : 'Reactivate warehouse'
                        }
                    >
                        <ActionIcon
                            variant="subtle"
                            color={warehouse.active ? 'red' : 'green'}
                            onClick={() => handleToggleStatus(warehouse)}
                        >
                            {warehouse.active ? (
                                <IconBan size={17} />
                            ) : (
                                <IconCheck size={17} />
                            )}
                        </ActionIcon>
                    </Tooltip>
                </Group>
            ),
        },
    ];

    return (
        <Container fluid px={0} py={0}>
            <Stack gap="lg">
                <Group justify="space-between">
                    <div>
                        <Title order={2}>Warehouses</Title>
                        <Text size="sm" c="dimmed" mt={4}>
                            Manage your warehouse locations and status.
                        </Text>
                    </div>

                    <Button
                        leftSection={<IconPlus size={16} />}
                        onClick={handleAddWarehouse}
                    >
                        Add Warehouse
                    </Button>
                </Group>

                <Paper withBorder radius="md" p="md">
                    {loading ? (
                        <Center py="xl">
                            <Loader />
                        </Center>
                    ) : (
                        <StockPilotTable
                            columns={columns}
                            data={warehouses}
                            rowKey="id"
                            minWidth={750}
                        />
                    )}
                </Paper>
            </Stack>

            <WarehouseFormModal
                opened={modalOpened}
                warehouse={selectedWarehouse}
                onClose={() => setModalOpened(false)}
                onSuccess={fetchWarehouses}
            />

            <ConfirmModal
                opened={confirmOpened}
                title={
                    selectedStatusWarehouse?.active
                        ? 'Deactivate Warehouse'
                        : 'Reactivate Warehouse'
                }
                message={
                    selectedStatusWarehouse?.active
                        ? 'Are you sure you want to deactivate this warehouse?'
                        : 'Are you sure you want to reactivate this warehouse?'
                }
                confirmLabel={
                    selectedStatusWarehouse?.active
                        ? 'Deactivate'
                        : 'Reactivate'
                }
                confirmColor={
                    selectedStatusWarehouse?.active ? 'red' : 'blue'
                }
                loading={statusLoading}
                error={statusError}
                onConfirm={confirmToggleWarehouseStatus}
                onClose={() => {
                    setConfirmOpened(false);
                    setStatusError(null);
                }}
            />
        </Container>
    );
};

export default Warehouses;
