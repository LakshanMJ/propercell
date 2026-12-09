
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
    Title,
    TextInput,
} from '@mantine/core';

import {
    IconPlus,
    IconSearch,
    IconShoppingCart,
    IconCash,
    IconReceipt,
    IconEye,
} from '@tabler/icons-react';

import StockPilotTable, {
    type StockPilotColumn,
} from '../components/common/StockPilotTable';

import {
    getSales,
    createSale,
    getSalesSummary,
    type SaleSummary,
    type Sale as ApiSale,
    type CreateSaleRequest,
    type PaymentMethod,
    type PaymentStatus,
    downloadSaleInvoice,
} from '../api/sales';

import {
    getWarehouses,
    type Warehouse,
} from '../api/warehouseService';

import ViewSaleModal from '../components/sales/ViewSaleModal';
import NewSaleModal from '../components/sales/NewSaleModal';

import { ActionIcon, Tooltip } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';

// UI model
interface Sale {
    id: number;
    saleNumber: string;
    customerName: string;
    phone: string;
    date: string;
    warehouse: string;
    paymentMethod: 'Cash' | 'Card' | 'Bank Transfer';
    paymentStatus: 'Paid' | 'Partially Paid' | 'Unpaid';
    total: number;
}

const formatCurrency = (amount: number) =>
    `LKR ${amount.toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const paymentMethodLabels: Record<PaymentMethod, Sale['paymentMethod']> = {
    CASH: 'Cash',
    CARD: 'Card',
    BANK_TRANSFER: 'Bank Transfer',
};

const paymentStatusLabels: Record<PaymentStatus, Sale['paymentStatus']> = {
    PAID: 'Paid',
    PARTIALLY_PAID: 'Partially Paid',
    UNPAID: 'Unpaid',
};

const mapSale = (sale: ApiSale): Sale => ({
    id: sale.id,
    saleNumber: sale.invoiceNumber,
    customerName: sale.customerName || 'Walk-in Customer',
    phone: sale.customerPhone || '—',
    date: sale.saleDate,
    warehouse: sale.warehouseName,
    paymentMethod: paymentMethodLabels[sale.paymentMethod],
    paymentStatus: paymentStatusLabels[sale.paymentStatus],
    total: sale.grandTotal,
});

export default function Sales() {
    const [sales, setSales] = useState<Sale[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [downloadingSaleId, setDownloadingSaleId] = useState<number | null>(null);

    const [search, setSearch] = useState('');
    const [warehouseFilter, setWarehouseFilter] = useState<string | null>(null);
    const [paymentFilter, setPaymentFilter] = useState<PaymentMethod | null>(null);
    const [statusFilter, setStatusFilter] = useState<PaymentStatus | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [newSaleOpened, setNewSaleOpened] = useState(false);
    const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);
    const [viewSaleOpened, setViewSaleOpened] = useState(false);

    const [summary, setSummary] = useState<SaleSummary | null>(null);
    const [summaryLoading, setSummaryLoading] = useState(true);

    const pageSize = 10;

    const onViewSale = (id: number) => {
        setSelectedSaleId(id);
        setViewSaleOpened(true);
    };

    const columns: StockPilotColumn<Sale>[] = [
        {
            key: 'saleNumber',
            label: 'Sale ID',
            align: 'left',
            searchable: true,
        },
        {
            key: 'customerName',
            label: 'Customer',
            align: 'left',
            render: (row) => (
                <Stack gap={2}>
                    <Text size="sm" fw={500}>{row.customerName}</Text>
                    {/* <Text size="xs" c="dimmed">{row.phone}</Text> */}
                </Stack>
            ),
            searchAccessor: (row) =>
                `${row.customerName} ${row.phone}`,
        },
        {
            key: 'date',
            label: 'Date',
            align: 'left',
            render: (row) => (
                <Text size="sm">
                    {new Date(row.date).toLocaleString()}
                </Text>
            ),
            sortAccessor: (row) =>
                new Date(row.date).getTime(),
        },
        {
            key: 'warehouse',
            label: 'Warehouse',
            align: 'left',
        },
        {
            key: 'paymentMethod',
            label: 'Payment Method',
            align: 'left',
            render: (row) => (
                <Badge variant="light" color="blue">
                    {row.paymentMethod}
                </Badge>
            ),
        },
        {
            key: 'paymentStatus',
            label: 'Payment Status',
            align: 'left',
            render: (row) => {
                const colors = {
                    Paid: 'green',
                    'Partially Paid': 'orange',
                    Unpaid: 'red',
                };

                return (
                    <Badge color={colors[row.paymentStatus]} variant="light">
                        {row.paymentStatus}
                    </Badge>
                );
            },
        },
        {
            key: 'total',
            label: 'Total',
            align: 'left',
            render: (row) => (
                <Text fw={600} size="sm">
                    {formatCurrency(row.total)}
                </Text>
            ),
        },
        {
            key: 'id',
            label: 'Actions',
            align: 'left',
            sortable: false,
            searchable: false,
            render: (row) => (
                <Group
                    gap={4}
                    justify="flex-start"
                    wrap="nowrap"
                    style={{ width: 'fit-content' }}
                >
                    <Tooltip label="View Sale">
                        <ActionIcon
                            variant="subtle"
                            color="blue"
                            size={32}
                            onClick={() => onViewSale(row.id)}
                            aria-label="View sale"
                        >
                            <IconEye size={17} />
                        </ActionIcon>
                    </Tooltip>

                    <Tooltip label="Download Invoice">
                        <ActionIcon
                            variant="light"
                            color="blue"
                            size={32}
                            onClick={() => handleDownloadInvoice(row)}
                            loading={downloadingSaleId === row.id}
                            aria-label="Download invoice"
                        >
                            <IconDownload size={17} />
                        </ActionIcon>
                    </Tooltip>
                </Group>
            ),
        },
    ];

    // const columns: StockPilotColumn<Sale>[] = [
    //     {
    //         key: 'saleNumber',
    //         label: 'Sale ID',
    //         searchable: true,
    //     },
    //     {
    //         key: 'customerName',
    //         label: 'Customer',
    //         render: (row) => (
    //             <Stack gap={2}>
    //                 <Text size="sm" fw={500}>{row.customerName}</Text>
    //                 <Text size="xs" c="dimmed">{row.phone}</Text>
    //             </Stack>
    //         ),
    //         searchAccessor: (row) =>
    //             `${row.customerName} ${row.phone}`,
    //     },
    //     {
    //         key: 'date',
    //         label: 'Date',
    //         render: (row) =>
    //             new Date(row.date).toLocaleString(),
    //         sortAccessor: (row) =>
    //             new Date(row.date).getTime(),
    //     },
    //     {
    //         key: 'warehouse',
    //         label: 'Warehouse',
    //     },
    //     {
    //         key: 'paymentMethod',
    //         label: 'Payment Method',
    //         render: (row) => (
    //             <Badge variant="light" color="blue">
    //                 {row.paymentMethod}
    //             </Badge>
    //         ),
    //     },
    //     {
    //         key: 'paymentStatus',
    //         label: 'Payment Status',
    //         render: (row) => {
    //             const colors = {
    //                 Paid: 'green',
    //                 'Partially Paid': 'orange',
    //                 Unpaid: 'red',
    //             };

    //             return (
    //                 <Badge color={colors[row.paymentStatus]} variant="light">
    //                     {row.paymentStatus}
    //                 </Badge>
    //             );
    //         },
    //     },
    //     {
    //         key: 'total',
    //         label: 'Total',
    //         align: 'right',
    //         render: (row) => (
    //             <Text fw={600} size="sm">
    //                 {formatCurrency(row.total)}
    //             </Text>
    //         ),
    //     },
    //     {
    //         key: 'id',
    //         label: 'Actions',
    //         sortable: false,
    //         searchable: false,
    //         render: (row) => (
    //             <Group gap={0} wrap="nowrap">
    //                 <Button
    //                     variant="subtle"
    //                     color="blue"
    //                     size="xs"
    //                     leftSection={<IconEye size={15} />}
    //                     onClick={() => onViewSale(row.id)}
    //                     style={{ marginRight: 0 }}
    //                 />

    //                 <Tooltip label="Download Invoice">
    //                     <ActionIcon
    //                         variant="light"
    //                         color="blue"
    //                         onClick={() => handleDownloadInvoice(row)}
    //                         loading={downloadingSaleId === row.id}
    //                         aria-label="Download invoice"
    //                     >
    //                         <IconDownload size={17} />
    //                     </ActionIcon>
    //                 </Tooltip>
    //             </Group>
    //         ),
    //     },
    // ];

    const handleDownloadInvoice = async (sale: Sale) => {
        setDownloadingSaleId(sale.id);

        try {
            const blob = await downloadSaleInvoice(sale.id);

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            link.href = url;
            link.download = `invoice-${sale.saleNumber}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download invoice:', err);
            setError(`Unable to download invoice ${sale.saleNumber}.`);
        } finally {
            setDownloadingSaleId(null);
        }
    };

    // Load warehouses for the warehouse filter
    useEffect(() => {
        let active = true;

        const loadWarehouses = async () => {
            try {
                const data = await getWarehouses();

                if (active) {
                    setWarehouses(data.filter((warehouse) => warehouse.active));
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

    // Load sales history from the backend
    useEffect(() => {
        let active = true;

        const loadSales = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await getSales({
                    page: currentPage - 1,
                    size: pageSize,
                    sortBy: 'createdAt',
                    direction: 'DESC',
                    ...(search.trim() && { search: search.trim() }),
                    ...(warehouseFilter && {
                        warehouseId: Number(warehouseFilter),
                    }),
                    ...(paymentFilter && {
                        paymentMethod: paymentFilter,
                    }),
                    ...(statusFilter && {
                        paymentStatus: statusFilter,
                    }),
                });

                if (!active) return;

                setSales(response.content.map(mapSale));
                setTotalPages(response.totalPages);
                setTotalRecords(response.totalElements);
            } catch (err) {
                console.error('Failed to load sales:', err);

                if (active) {
                    setError('Unable to load sales history. Please try again.');
                    setSales([]);
                    setTotalPages(0);
                    setTotalRecords(0);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadSales();

        return () => {
            active = false;
        };
    }, [
        currentPage,
        search,
        warehouseFilter,
        paymentFilter,
        statusFilter,
        refreshKey,
    ]);

    const handleSaveSale = async (sale: CreateSaleRequest) => {
        await createSale(sale);

        setNewSaleOpened(false);
        setCurrentPage(1);
        setRefreshKey((current) => current + 1);
    };

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleWarehouseChange = (value: string | null) => {
        setWarehouseFilter(value);
        setCurrentPage(1);
    };

    const handlePaymentChange = (value: string | null) => {
        setPaymentFilter(value as PaymentMethod | null);
        setCurrentPage(1);
    };

    const handleStatusChange = (value: string | null) => {
        setStatusFilter(value as PaymentStatus | null);
        setCurrentPage(1);
    };

    const warehouseOptions = warehouses.map((warehouse) => ({
        value: String(warehouse.id),
        label: warehouse.name,
    }));

    useEffect(() => {
        console.log('Sales search value:', search);
    }, [search]);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                setSummaryLoading(true);
                const data = await getSalesSummary();
                setSummary(data);
            } catch (error) {
                console.error('Failed to load sales summary:', error);
            } finally {
                setSummaryLoading(false);
            }
        };

        fetchSummary();
    }, []);

    return (
        <Stack gap="lg">
            <Group justify="space-between" align="center">
                <div>
                    <Title order={2}>Sales</Title>
                    <Text c="dimmed" size="sm" mt={4}>
                        Manage sales transactions and customer orders.
                    </Text>
                </div>

                <Button
                    color="blue"
                    leftSection={<IconPlus size={16} />}
                    onClick={() => setNewSaleOpened(true)}
                >
                    New Sale
                </Button>
            </Group>

            <Grid>
                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                    <Card withBorder radius="md" padding="lg">
                        <Group justify="space-between">
                            <Text size="sm" c="dimmed">Today's Sales</Text>
                            <IconShoppingCart size={20} color="gray" />
                        </Group>
                        <Title order={3} mt="sm">
                            {summaryLoading ? 'Loading...' : formatCurrency(summary?.todaySales ?? 0)}
                        </Title>
                        <Text size="xs" c="dimmed" mt={4}>
                            {summaryLoading ? 'Loading...' : `${summary?.todayTransactions ?? 0} transactions`}
                        </Text>
                    </Card>
                </Grid.Col>

                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                    <Card withBorder radius="md" padding="lg">
                        <Group justify="space-between">
                            <Text size="sm" c="dimmed">This Month</Text>
                            <IconReceipt size={20} color="gray" />
                        </Group>
                        <Title order={3} mt="sm">
                            {summaryLoading ? 'Loading...' : formatCurrency(summary?.monthSales ?? 0)}
                        </Title>
                        <Text size="xs" c="dimmed" mt={4}>
                            {summaryLoading ? 'Loading...' : `${summary?.monthTransactions ?? 0} transactions`}
                        </Text>
                    </Card>
                </Grid.Col>

                <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                    <Card withBorder radius="md" padding="lg">
                        <Group justify="space-between">
                            <Text size="sm" c="dimmed">Outstanding</Text>
                            <IconCash size={20} color="gray" />
                        </Group>
                        <Title order={3} mt="sm">
                            {summaryLoading ? 'Loading...' : formatCurrency(summary?.outstanding ?? 0)}
                        </Title>
                        <Text size="xs" c="dimmed" mt={4}>
                            {summaryLoading
                                ? 'Loading...'
                                : `${summary?.outstandingTransactions ?? 0} unpaid / partially paid`}
                        </Text>
                    </Card>
                </Grid.Col>
            </Grid>

            <Card withBorder radius="md" padding="lg">
                <Stack gap="md">
                    <Group justify="space-between">
                        <Title order={4}>Sales History</Title>
                        <Text size="xs" c="dimmed">
                            {totalRecords} records
                        </Text>
                    </Group>

                    <Grid align="end">
                        <Grid.Col span={{ base: 12, md: 4 }}>
                            <Text size="sm" fw={500} mb={5}>
                                Search
                            </Text>
                            {/* <TextInput
                                placeholder="Search sale ID, customer or phone..."
                                leftSection={<IconSearch size={16} />}
                                value={search}
                                onChange={(event) =>
                                    handleSearchChange(event.currentTarget.value)
                                }
                            /> */}
                            <TextInput
                                name="sales-search"
                                autoComplete="off"
                                placeholder="Search sale ID, customer or phone..."
                                leftSection={<IconSearch size={16} />}
                                value={search}
                                onChange={(event) =>
                                    handleSearchChange(event.currentTarget.value)
                                }
                            />
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, sm: 4, md: 2.5 }}>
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

                        <Grid.Col span={{ base: 12, sm: 4, md: 2.5 }}>
                            <Text size="sm" fw={500} mb={5}>
                                Payment Method
                            </Text>
                            <Select
                                placeholder="All methods"
                                clearable
                                data={[
                                    { value: 'CASH', label: 'Cash' },
                                    { value: 'CARD', label: 'Card' },
                                    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                                ]}
                                value={paymentFilter}
                                onChange={handlePaymentChange}
                            />
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, sm: 4, md: 3 }}>
                            <Text size="sm" fw={500} mb={5}>
                                Payment Status
                            </Text>
                            <Select
                                placeholder="All statuses"
                                clearable
                                data={[
                                    { value: 'PAID', label: 'Paid' },
                                    { value: 'PARTIALLY_PAID', label: 'Partially Paid' },
                                    { value: 'UNPAID', label: 'Unpaid' },
                                ]}
                                value={statusFilter}
                                onChange={handleStatusChange}
                            />
                        </Grid.Col>
                    </Grid>

                    {error && (
                        <Alert color="red" title="Sales history error">
                            {error}
                        </Alert>
                    )}

                    {loading ? (
                        <Center py="xl">
                            <Loader color="blue" />
                        </Center>
                    ) : (
                        <>
                            {/* <StockPilotTable
                                columns={columns}
                                data={sales}
                                rowKey="id"
                                minWidth={1150}
                                enableSearch={false}
                                enableSorting={false}
                            /> */}

                            <StockPilotTable
                                columns={columns}
                                data={sales}
                                rowKey="id"
                                minWidth={0}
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

            <NewSaleModal
                opened={newSaleOpened}
                onClose={() => setNewSaleOpened(false)}
                onSave={handleSaveSale}
            />

            <ViewSaleModal
                opened={viewSaleOpened}
                saleId={selectedSaleId}
                onClose={() => {
                    setViewSaleOpened(false);
                    setSelectedSaleId(null);
                }}
            />
        </Stack>
    );
}
