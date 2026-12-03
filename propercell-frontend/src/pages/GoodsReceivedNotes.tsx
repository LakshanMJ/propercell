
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

import NewGoodsReceivedNoteModal from '../components/goods-received-notes/NewGoodsReceivedNoteModal';
import goodsReceivedNoteService, {
    type GoodsReceivedNote,
} from '../api/goodsReceivedNoteService';

import { useAuth } from '../auth/AuthContext';

import ViewGoodsReceivedNoteModal from '../components/goods-received-notes/ViewGoodsReceivedNoteModal';

export default function GoodsReceivedNotes() {
    const { user } = useAuth();

    const role = user?.role;

    const canCreate =
        role === 'ADMIN' ||
        role === 'BRANCH_MANAGER' ||
        role === 'WAREHOUSE_STAFF';

    const [goodsReceivedNotes, setGoodsReceivedNotes] =
        useState<GoodsReceivedNote[]>([]);

    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const [refreshKey, setRefreshKey] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [createModalOpened, setCreateModalOpened] = useState(false);
    const [selectedGrnId, setSelectedGrnId] = useState<number | null>(null);

    useEffect(() => {
        let active = true;

        const loadGoodsReceivedNotes = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await goodsReceivedNoteService.getAll();

                if (active) {
                    setGoodsReceivedNotes(response);
                }
            } catch (err) {
                console.error('Failed to load goods received notes:', err);

                if (active) {
                    setError(
                        'Unable to load goods received notes. Please try again.'
                    );
                    setGoodsReceivedNotes([]);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadGoodsReceivedNotes();

        return () => {
            active = false;
        };
    }, [refreshKey]);

    const filteredNotes = goodsReceivedNotes.filter((grn) => {
        const searchValue = search.trim().toLowerCase();

        if (!searchValue) return true;

        return (
            grn.grnNumber.toLowerCase().includes(searchValue) ||
            grn.deliveryNoteNumber.toLowerCase().includes(searchValue) ||
            grn.poNumber.toLowerCase().includes(searchValue) ||
            grn.warehouseName.toLowerCase().includes(searchValue) ||
            grn.receivedByName.toLowerCase().includes(searchValue)
        );
    });

    const totalPages = Math.ceil(filteredNotes.length / pageSize);

    const paginatedNotes = filteredNotes.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1);
    };

    const columns: StockPilotColumn<GoodsReceivedNote>[] = [
        {
            key: 'grnNumber',
            label: 'GRN Number',
            render: (row) => (
                <Text fw={600} size="sm">
                    {row.grnNumber}
                </Text>
            ),
        },
        {
            key: 'deliveryNoteNumber',
            label: 'Delivery Note',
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
            key: 'receivedAt',
            label: 'Received Date',
            render: (row) => new Date(row.receivedAt).toLocaleString(),
        },
        {
            key: 'receivedByName',
            label: 'Received By',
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
                    onClick={() => setSelectedGrnId(row.id)}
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
                        <Title order={2}>Goods Received Notes</Title>
                        <Text c="dimmed" size="sm" mt={4}>
                            Record and review quantities physically received against delivery notes.
                        </Text>
                    </div>

                    {canCreate && (
                        <Button
                            color="blue"
                            leftSection={<IconPlus size={16} />}
                            onClick={() => setCreateModalOpened(true)}
                        >
                            Record GRN
                        </Button>
                    )}
                </Group>

                <Card withBorder radius="md" padding="lg">
                    <Stack gap="md">
                        <Group justify="space-between">
                            <Title order={4}>GRN History</Title>

                            <Text size="xs" c="dimmed">
                                {filteredNotes.length} records
                            </Text>
                        </Group>

                        <TextInput
                            placeholder="Search GRN, DN, PO or warehouse..."
                            leftSection={<IconSearch size={16} />}
                            value={search}
                            onChange={(event) =>
                                handleSearchChange(event.currentTarget.value)
                            }
                        />

                        {error && (
                            <Alert color="red" title="GRN error">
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
                                    data={paginatedNotes}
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

            <NewGoodsReceivedNoteModal
                opened={createModalOpened}
                onClose={() => setCreateModalOpened(false)}
                onCreated={() => {
                    setRefreshKey((previous) => previous + 1);
                    setCurrentPage(1);
                }}
            />

            <ViewGoodsReceivedNoteModal
                opened={selectedGrnId !== null}
                onClose={() => setSelectedGrnId(null)}
                goodsReceivedNoteId={selectedGrnId}
            />
        </>
    );
}
