
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
    Center,
    Group,
    Loader,
    Pagination,
    Stack,
    Text,
    Title,
} from '@mantine/core';

import { IconAlertCircle } from '@tabler/icons-react';

import StockPilotTable, {
    type StockPilotColumn,
} from '../components/common/StockPilotTable';

import {
    getStockMovements,
    type StockMovement,
} from '../api/stockMovementService';

const PAGE_SIZE = 10;

const columns: StockPilotColumn<StockMovement>[] = [
    {
        key: 'id',
        label: 'Movement ID',
        render: (row) => `#${String(row.id).padStart(4, '0')}`,
        sortable: true,
    },
    {
        key: 'product',
        label: 'Product',
        render: (row) => (
            <Stack gap={2}>
                <Text size="sm" fw={500}>
                    {row.product?.name ?? 'Unknown product'}
                </Text>
                <Text size="xs" c="dimmed">
                    {row.product?.sku ?? '—'}
                </Text>
            </Stack>
        ),
        searchAccessor: (row) =>
            `${row.product?.name ?? ''} ${row.product?.sku ?? ''}`,
        sortAccessor: (row) => row.product?.name ?? '',
    },
    {
        key: 'movementType',
        label: 'Movement Type',
        render: (row) => {
            const colors = {
                IN: 'blue',
                OUT: 'orange',
                TRANSFER: 'violet',
            };

            return (
                <Badge color={colors[row.movementType]} variant="light">
                    {row.movementType}
                </Badge>
            );
        },
    },
    {
        key: 'quantity',
        label: 'Quantity',
        align: 'right',
        render: (row) => row.quantity.toLocaleString(),
    },
    {
        key: 'sourceWarehouse',
        label: 'Source Warehouse',
        render: (row) => row.sourceWarehouse?.name ?? '—',
        searchAccessor: (row) => row.sourceWarehouse?.name ?? '',
        sortAccessor: (row) => row.sourceWarehouse?.name ?? '',
    },
    {
        key: 'destinationWarehouse',
        label: 'Destination Warehouse',
        render: (row) => row.destinationWarehouse?.name ?? '—',
        searchAccessor: (row) => row.destinationWarehouse?.name ?? '',
        sortAccessor: (row) => row.destinationWarehouse?.name ?? '',
    },
    {
        key: 'note',
        label: 'Note',
        render: (row) => row.note || '—',
    },
    {
        key: 'createdAt',
        label: 'Date',
        render: (row) =>
            new Date(row.createdAt).toLocaleString(),
        sortAccessor: (row) =>
            new Date(row.createdAt).getTime(),
    },
];

export default function StockMovements() {
    const [movements, setMovements] = useState<StockMovement[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMovements = async () => {
            try {
                setLoading(true);
                setError(null);

                const response = await getStockMovements({
                    page: currentPage - 1,
                    size: PAGE_SIZE,
                    sortBy: 'createdAt',
                    direction: 'desc',
                });

                setMovements(response.content);
                setTotalPages(response.totalPages);
            } catch (err) {
                console.error('Failed to load stock movements:', err);
                setError('Failed to load stock movements. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        fetchMovements();
    }, [currentPage]);

    return (
        <Stack gap="lg">
            <div>
                <Title order={2}>Stock Movements</Title>
                <Text c="dimmed" size="sm" mt={4}>
                    View the history of stock movements across warehouses.
                </Text>
            </div>

            {error && (
                <Alert
                    icon={<IconAlertCircle size={16} />}
                    color="red"
                    title="Error"
                >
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
                        data={movements}
                        rowKey="id"
                        minWidth={1100}
                    />

                    {totalPages > 1 && (
                        <Group justify="flex-end">
                            <Pagination
                                value={currentPage}
                                onChange={setCurrentPage}
                                total={totalPages}
                                color="blue"
                            />
                        </Group>
                    )}
                </>
            )}
        </Stack>
    );
}
