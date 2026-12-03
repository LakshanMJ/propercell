
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Card,
    Center,
    Group,
    Loader,
    Pagination,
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

import NewDeliveryNoteModal from '../components/delivery-notes/NewDeliveryNoteModal';
import ViewDeliveryNoteModal from '../components/delivery-notes/ViewDeliveryNoteModal';

import deliveryNoteService, {
    type DeliveryNote,
} from '../api/deliveryNoteService';

import { useAuth } from '../auth/AuthContext';

export default function DeliveryNotes() {
    const { user } = useAuth();

    const role = user?.role;

    const canCreate =
        role === 'ADMIN' ||
        role === 'BRANCH_MANAGER' ||
        role === 'WAREHOUSE_STAFF';

    const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
    const [search, setSearch] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const [refreshKey, setRefreshKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [createModalOpened, setCreateModalOpened] = useState(false);
    const [viewModalOpened, setViewModalOpened] = useState(false);
    const [selectedDeliveryNoteId, setSelectedDeliveryNoteId] =
        useState<number | null>(null);

    useEffect(() => {
        let active = true;

        const loadDeliveryNotes = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await deliveryNoteService.getAll();

                if (active) {
                    setDeliveryNotes(response);
                }
            } catch (err) {
                console.error('Failed to load delivery notes:', err);

                if (active) {
                    setError(
                        'Unable to load delivery notes. Please try again.'
                    );
                    setDeliveryNotes([]);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadDeliveryNotes();

        return () => {
            active = false;
        };
    }, [refreshKey]);

    const filteredDeliveryNotes = deliveryNotes.filter((note) => {
        const searchValue = search.trim().toLowerCase();

        if (!searchValue) return true;

        return (
            note.deliveryNoteNumber.toLowerCase().includes(searchValue) ||
            note.poNumber.toLowerCase().includes(searchValue) ||
            note.warehouseName.toLowerCase().includes(searchValue) ||
            (note.supplierDeliveryNoteNumber || '')
                .toLowerCase()
                .includes(searchValue)
        );
    });

    const totalPages = Math.ceil(
        filteredDeliveryNotes.length / pageSize
    );

    const paginatedDeliveryNotes = filteredDeliveryNotes.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const handleView = (id: number) => {
        setSelectedDeliveryNoteId(id);
        setViewModalOpened(true);
    };

    const handleCloseView = () => {
        setViewModalOpened(false);
        setSelectedDeliveryNoteId(null);
    };

    const handleCreated = () => {
        setRefreshKey((previous) => previous + 1);
        setCurrentPage(1);
    };

    const columns: StockPilotColumn<DeliveryNote>[] = [
        {
            key: 'deliveryNoteNumber',
            label: 'Delivery Note',
            render: (row) => (
                <Text fw={600} size="sm">
                    {row.deliveryNoteNumber}
                </Text>
            ),
        },
        {
            key: 'poNumber',
            label: 'Purchase Order',
        },
        {
            key: 'warehouseName',
            label: 'Warehouse',
        },
        {
            key: 'supplierDeliveryNoteNumber',
            label: 'Supplier DN Number',
            render: (row) => row.supplierDeliveryNoteNumber || '-',
        },
        {
            key: 'deliveryDate',
            label: 'Delivery Date',
            render: (row) =>
                new Date(`${row.deliveryDate}T00:00:00`).toLocaleDateString(),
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
            key: 'recordedByName',
            label: 'Recorded By',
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
                    onClick={() => handleView(row.id)}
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
                        <Title order={2}>Delivery Notes</Title>
                        <Text c="dimmed" size="sm" mt={4}>
                            Record supplier deliveries against approved purchase orders.
                        </Text>
                    </div>

                    {canCreate && (
                        <Button
                            color="blue"
                            leftSection={<IconPlus size={16} />}
                            onClick={() => setCreateModalOpened(true)}
                        >
                            Create Delivery Note
                        </Button>
                    )}
                </Group>

                <Card withBorder radius="md" padding="lg">
                    <Stack gap="md">
                        <Group justify="space-between">
                            <Title order={4}>
                                Delivery Note History
                            </Title>

                            <Text size="xs" c="dimmed">
                                {filteredDeliveryNotes.length} records
                            </Text>
                        </Group>

                        <TextInput
                            placeholder="Search DN number, PO number or warehouse..."
                            leftSection={<IconSearch size={16} />}
                            value={search}
                            onChange={(event) =>
                                handleSearchChange(
                                    event.currentTarget.value
                                )
                            }
                        />

                        {error && (
                            <Alert color="red" title="Delivery note error">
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
                                    data={paginatedDeliveryNotes}
                                    rowKey="id"
                                    minWidth={1100}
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

            <NewDeliveryNoteModal
                opened={createModalOpened}
                onClose={() => setCreateModalOpened(false)}
                onCreated={handleCreated}
            />

            <ViewDeliveryNoteModal
                opened={viewModalOpened}
                onClose={handleCloseView}
                deliveryNoteId={selectedDeliveryNoteId}
            />
        </>
    );
}
