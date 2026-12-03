
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Button,
    Card,
    Center,
    Grid,
    Group,
    Loader,
    Pagination,
    Select,
    Stack,
    Text,
    TextInput,
    Title,
} from '@mantine/core';

import {
    IconSearch,
    IconEye,
    IconPlus,
} from '@tabler/icons-react';

import StockPilotTable, {
    type StockPilotColumn,
} from '../components/common/StockPilotTable';

import ViewPurchaseRequisitionModal from '../components/purchase-requisitions/ViewPurchaseRequisitionModal';

import {
    getPurchaseRequisitions,
    type PurchaseRequisition,
    type PurchaseRequisitionStatus,
} from '../api/purchaseRequisitionService';

import {
    getWarehouses,
    type Warehouse,
} from '../api/warehouseService';

import { useAuth } from '../auth/AuthContext';

import NewPurchaseRequisitionModal from '../components/purchase-requisitions/NewPurchaseRequisitionModal';

const statusLabels: Record<PurchaseRequisitionStatus, string> = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    PARTIALLY_ORDERED: 'Partially Ordered',
    ORDERED: 'Ordered',
    CANCELLED: 'Cancelled',
};

const statusColors: Record<PurchaseRequisitionStatus, string> = {
    PENDING: 'orange',
    APPROVED: 'green',
    REJECTED: 'red',
    PARTIALLY_ORDERED: 'blue',
    ORDERED: 'teal',
    CANCELLED: 'gray',
};

export default function PurchaseRequisitions() {
    const { user } = useAuth();

    const role = user?.role;
    const canReview =
        role === 'ADMIN' || role === 'PURCHASING_MANAGER';

    const [requisitions, setRequisitions] =
        useState<PurchaseRequisition[]>([]);

    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);

    const [search, setSearch] = useState('');
    const [warehouseFilter, setWarehouseFilter] =
        useState<string | null>(null);
    const [statusFilter, setStatusFilter] =
        useState<PurchaseRequisitionStatus | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [selectedRequisitionId, setSelectedRequisitionId] =
        useState<number | null>(null);
    const [viewModalOpened, setViewModalOpened] = useState(false);
    const [createModalOpened, setCreateModalOpened] = useState(false);

    const pageSize = 10;

    const handleRequisitionCreated = () => {
        setCurrentPage(1);
        setRefreshKey((previous) => previous + 1);
    };

    useEffect(() => {
        let active = true;

        const loadWarehouses = async () => {
            try {
                const data = await getWarehouses();

                if (active) {
                    setWarehouses(
                        data.filter((warehouse) => warehouse.active)
                    );
                }
            } catch (err) {
                console.error('Failed to load warehouses:', err);
            }
        };

        loadWarehouses();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;

        const loadRequisitions = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await getPurchaseRequisitions({
                    page: currentPage - 1,
                    size: pageSize,
                    sortBy: 'createdAt',
                    direction: 'DESC',
                    ...(search.trim() && {
                        search: search.trim(),
                    }),
                    ...(warehouseFilter && {
                        warehouseId: Number(warehouseFilter),
                    }),
                    ...(statusFilter && {
                        status: statusFilter,
                    }),
                });

                if (!active) return;

                setRequisitions(response.content);
                setTotalPages(response.totalPages);
                setTotalRecords(response.totalElements);
            } catch (err) {
                console.error('Failed to load requisitions:', err);

                if (active) {
                    setError(
                        'Unable to load purchase requisitions. Please try again.'
                    );
                    setRequisitions([]);
                    setTotalPages(0);
                    setTotalRecords(0);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadRequisitions();

        return () => {
            active = false;
        };
    }, [
        currentPage,
        search,
        warehouseFilter,
        statusFilter,
        refreshKey,
    ]);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleWarehouseChange = (value: string | null) => {
        setWarehouseFilter(value);
        setCurrentPage(1);
    };

    const handleStatusChange = (value: string | null) => {
        setStatusFilter(
            value as PurchaseRequisitionStatus | null
        );
        setCurrentPage(1);
    };

    const handleViewRequisition = (id: number) => {
        setSelectedRequisitionId(id);
        setViewModalOpened(true);
    };

    const handleCloseViewModal = () => {
        setViewModalOpened(false);
        setSelectedRequisitionId(null);
    };

    const handleRequisitionUpdated = () => {
        setRefreshKey((previous) => previous + 1);
    };

    const columns: StockPilotColumn<PurchaseRequisition>[] = [
        {
            key: 'id',
            label: 'Requisition ID',
            render: (row) => (
                <Text fw={600} size="sm">
                    PR-{String(row.id).padStart(4, '0')}
                </Text>
            ),
        },
        {
            key: 'warehouseName',
            label: 'Warehouse',
        },
        {
            key: 'requestedByName',
            label: 'Requested By',
        },
        {
            key: 'createdAt',
            label: 'Created Date',
            render: (row) =>
                new Date(row.createdAt).toLocaleString(),
            sortAccessor: (row) =>
                new Date(row.createdAt).getTime(),
        },
        {
            key: 'items',
            label: 'Items',
            render: (row) => (
                <Text size="sm">
                    {row.items.length} item(s)
                </Text>
            ),
            sortable: false,
            searchable: false,
        },
        {
            key: 'status',
            label: 'Status',
            render: (row) => (
                <Badge
                    color={statusColors[row.status]}
                    variant="light"
                >
                    {statusLabels[row.status]}
                </Badge>
            ),
        },
        {
            key: 'id',
            label: 'Actions',
            sortable: false,
            searchable: false,
            render: (row) => (
                <Group gap="xs">
                    <Button
                        variant="subtle"
                        color="blue"
                        size="xs"
                        leftSection={<IconEye size={15} />}
                        onClick={() => handleViewRequisition(row.id)}
                    >
                        View
                    </Button>

                    {canReview && row.status === 'PENDING' && (
                        <Text size="xs" c="dimmed">
                            Awaiting review
                        </Text>
                    )}
                </Group>
            ),
        },
    ];

    const warehouseOptions = warehouses.map((warehouse) => ({
        value: String(warehouse.id),
        label: warehouse.name,
    }));

    return (
        <>
            <Stack gap="lg">
                <Group justify="space-between" align="center">
                    <div>
                        <Title order={2}>Purchase Requisitions</Title>
                        <Text c="dimmed" size="sm" mt={4}>
                            Manage and review purchase requests from warehouses.
                        </Text>
                    </div>

                    <Button
                        color="blue"
                        leftSection={<IconPlus size={16} />}
                        onClick={() => setCreateModalOpened(true)}
                    >
                        New Requisition
                    </Button>
                </Group>

                <Card withBorder radius="md" padding="lg">
                    <Stack gap="md">
                        <Group justify="space-between">
                            <Title order={4}>Requisition History</Title>
                            <Text size="xs" c="dimmed">
                                {totalRecords} records
                            </Text>
                        </Group>

                        <Grid align="end">
                            <Grid.Col span={{ base: 12, md: 5 }}>
                                <Text size="sm" fw={500} mb={5}>
                                    Search
                                </Text>
                                <TextInput
                                    placeholder="Search warehouse, requester or notes..."
                                    leftSection={<IconSearch size={16} />}
                                    value={search}
                                    onChange={(event) =>
                                        handleSearchChange(
                                            event.currentTarget.value
                                        )
                                    }
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6, md: 3.5 }}>
                                <Text size="sm" fw={500} mb={5}>
                                    Warehouse
                                </Text>
                                <Select
                                    placeholder="All warehouses"
                                    clearable
                                    data={warehouseOptions}
                                    value={warehouseFilter}
                                    onChange={handleWarehouseChange}
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6, md: 3.5 }}>
                                <Text size="sm" fw={500} mb={5}>
                                    Status
                                </Text>
                                <Select
                                    placeholder="All statuses"
                                    clearable
                                    data={Object.entries(statusLabels).map(
                                        ([value, label]) => ({
                                            value,
                                            label,
                                        })
                                    )}
                                    value={statusFilter}
                                    onChange={handleStatusChange}
                                />
                            </Grid.Col>
                        </Grid>

                        {error && (
                            <Alert color="red" title="Requisition error">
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
                                    data={requisitions}
                                    rowKey="id"
                                    minWidth={1050}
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
            </Stack>

            <ViewPurchaseRequisitionModal
                opened={viewModalOpened}
                onClose={handleCloseViewModal}
                requisitionId={selectedRequisitionId}
                canReview={canReview}
                onUpdated={handleRequisitionUpdated}
            />
            <NewPurchaseRequisitionModal
                opened={createModalOpened}
                onClose={() => setCreateModalOpened(false)}
                onCreated={handleRequisitionCreated}
            />
        </>
    );
}
