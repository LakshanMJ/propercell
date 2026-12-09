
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
    ActionIcon,
Tooltip,
} from '@mantine/core';

import {
    IconSearch,
    IconEye,
    IconPlus,
} from '@tabler/icons-react';

import StockPilotTable, {
    type StockPilotColumn,
} from '../components/common/StockPilotTable';

import ViewPurchaseOrderModal from '../components/purchase-orders/ViewPurchaseOrderModal';

import NewPurchaseOrderModal from '../components/purchase-orders/NewPurchaseOrderModal';

import {
    getPurchaseOrders,
    type PurchaseOrder,
    type PurchaseOrderStatus,
} from '../api/purchaseOrderService';

import { useAuth } from '../auth/AuthContext';

const statusLabels: Record<PurchaseOrderStatus, string> = {
    PENDING_APPROVAL: 'Pending Approval',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
    ISSUED: 'Issued',
    PARTIALLY_RECEIVED: 'Partially Received',
    FULLY_RECEIVED: 'Fully Received',
    CANCELLED: 'Cancelled',
};

const statusColors: Record<PurchaseOrderStatus, string> = {
    PENDING_APPROVAL: 'orange',
    APPROVED: 'green',
    REJECTED: 'red',
    ISSUED: 'blue',
    PARTIALLY_RECEIVED: 'cyan',
    FULLY_RECEIVED: 'teal',
    CANCELLED: 'gray',
};

export default function PurchaseOrders() {
    const { user } = useAuth();

    const role = user?.role;

    const canReview =
        role === 'ADMIN' || role === 'PURCHASING_MANAGER';

    const canCreate =
        role === 'ADMIN' || role === 'PURCHASING_OFFICER';

    const canDownloadPdf =
        role === 'ADMIN' || role === 'PURCHASING_MANAGER';

    const [purchaseOrders, setPurchaseOrders] =
        useState<PurchaseOrder[]>([]);

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] =
        useState<PurchaseOrderStatus | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [createModalOpened, setCreateModalOpened] = useState(false);

    const [selectedPurchaseOrderId, setSelectedPurchaseOrderId] =
        useState<number | null>(null);

    const [viewModalOpened, setViewModalOpened] = useState(false);

    const pageSize = 10;

    const handlePurchaseOrderCreated = () => {
        setRefreshKey((previous) => previous + 1);
    };

    useEffect(() => {
        let active = true;

        const loadPurchaseOrders = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await getPurchaseOrders({
                    page: currentPage - 1,
                    size: pageSize,
                    sort: 'createdAt,desc',
                    ...(search.trim() && {
                        search: search.trim(),
                    }),
                    ...(statusFilter && {
                        status: statusFilter,
                    }),
                });

                if (!active) return;

                setPurchaseOrders(response.content);
                setTotalPages(response.totalPages);
                setTotalRecords(response.totalElements);
            } catch (err) {
                console.error('Failed to load purchase orders:', err);

                if (active) {
                    setError(
                        'Unable to load purchase orders. Please try again.'
                    );
                    setPurchaseOrders([]);
                    setTotalPages(0);
                    setTotalRecords(0);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadPurchaseOrders();

        return () => {
            active = false;
        };
    }, [currentPage, search, statusFilter, refreshKey]);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleStatusChange = (value: string | null) => {
        setStatusFilter(value as PurchaseOrderStatus | null);
        setCurrentPage(1);
    };

    const handleViewPurchaseOrder = (id: number) => {
        setSelectedPurchaseOrderId(id);
        setViewModalOpened(true);
    };

    const handleCloseViewModal = () => {
        setViewModalOpened(false);
        setSelectedPurchaseOrderId(null);
    };

    const handlePurchaseOrderUpdated = () => {
        setRefreshKey((previous) => previous + 1);
    };

    const columns: StockPilotColumn<PurchaseOrder>[] = [
        {
            key: 'poNumber',
            label: 'PO Number',
            render: (row) => (
                <Text fw={600} size="sm">
                    {row.poNumber}
                </Text>
            ),
        },
        {
            key: 'supplierName',
            label: 'Supplier',
        },
        {
            key: 'createdByName',
            label: 'Created By',
        },
        {
            key: 'createdAt',
            label: 'Created Date',
            render: (row) => new Date(row.createdAt).toLocaleDateString(),
            sortAccessor: (row) =>
                new Date(row.createdAt).getTime(),
        },
        {
            key: 'items',
            label: 'Products',
            render: (row) => (
                <Text size="sm">
                    {row.items.length} product(s)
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
                <Button
                    variant="subtle"
                    color="blue"
                    size="xs"
                    leftSection={<IconEye size={15} />}
                    onClick={() => handleViewPurchaseOrder(row.id)}
                >
                    View
                </Button>
            ),
        },
    ];

    return (
        <>
            <Stack gap="lg">
                <Group justify="space-between" align="center">
                    <div>
                        <Title order={2}>Purchase Orders</Title>
                        <Text c="dimmed" size="sm" mt={4}>
                            Manage purchase orders and track their approval status.
                        </Text>
                    </div>

                    {canCreate && (
                        <Button
                            color="blue"
                            leftSection={<IconPlus size={16} />}
                            onClick={() => setCreateModalOpened(true)}
                        >
                            Create Purchase Order
                        </Button>
                    )}
                </Group>

                <Card withBorder radius="md" padding="lg">
                    <Stack gap="md">
                        <Group justify="space-between">
                            <Title order={4}>Purchase Order History</Title>

                            <Text size="xs" c="dimmed">
                                {totalRecords} records
                            </Text>
                        </Group>

                        <Grid align="end">
                            <Grid.Col span={{ base: 12, md: 7 }}>
                                <Text size="sm" fw={500} mb={5}>
                                    Search
                                </Text>

                                <TextInput
                                    placeholder="Search PO number or supplier..."
                                    leftSection={<IconSearch size={16} />}
                                    value={search}
                                    onChange={(event) =>
                                        handleSearchChange(
                                            event.currentTarget.value
                                        )
                                    }
                                />
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, md: 5 }}>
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
                            <Alert color="red" title="Purchase order error">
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
                                    data={purchaseOrders}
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
            </Stack>

            <ViewPurchaseOrderModal
                opened={viewModalOpened}
                onClose={handleCloseViewModal}
                purchaseOrderId={selectedPurchaseOrderId}
                canReview={canReview}
                canDownloadPdf={canDownloadPdf}
                onUpdated={handlePurchaseOrderUpdated}
            />

            <NewPurchaseOrderModal
                opened={createModalOpened}
                onClose={() => setCreateModalOpened(false)}
                onCreated={handlePurchaseOrderCreated}
            />
        </>
    );
}
