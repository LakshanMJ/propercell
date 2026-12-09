
import { useEffect, useState } from 'react';
import {
    Badge,
    Button,
    Center,
    Container,
    Grid,
    Group,
    Loader,
    Paper,
    Stack,
    Text,
    Title,
} from '@mantine/core';

import { IconPackage, IconBuildingWarehouse, IconBox } from '@tabler/icons-react';

import { getStocks } from '../api/stockService';
import type { Stock as StockItem } from '../api/stockService';

import StockPilotTable from '../components/common/StockPilotTable';
import type { StockPilotColumn } from '../components/common/StockPilotTable';
import StockMovementModal from '../components/stock/StockMovementModal';

// const formatCurrency = (value: number) =>
//     `LKR ${value.toLocaleString('en-LK', {
//         minimumFractionDigits: 2,
//         maximumFractionDigits: 2,
//     })}`;

const Stock = () => {
    const [stocks, setStocks] = useState<StockItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [movementModalOpened, setMovementModalOpened] = useState(false);
    const [movementType, setMovementType] = useState<'IN' | 'TRANSFER'>('IN');

    const fetchStocks = async () => {
        try {
            setLoading(true);
            const data = await getStocks();
            setStocks(data);
        } catch (error) {
            console.error('Failed to fetch stocks:', error);
        } finally {
            setLoading(false);
        }
    };

    const openMovementModal = (type: 'IN' | 'TRANSFER') => {
        setMovementType(type);
        setMovementModalOpened(true);
    };

    useEffect(() => {
        fetchStocks();
    }, []);

    const totalUnits = stocks.reduce(
        (total, stock) => total + stock.quantity,
        0
    );

    const stockedProducts = new Set(
        stocks
            .filter((stock) => stock.quantity > 0)
            .map((stock) => stock.product.id)
    ).size;

    const activeWarehouses = new Set(
        stocks
            .filter((stock) => stock.quantity > 0)
            .map((stock) => stock.warehouse.id)
    ).size;

    const columns: StockPilotColumn<StockItem>[] = [
        {
            key: 'product',
            label: 'Product',
            render: (stock) => (
                <Group gap="sm">
                    <IconPackage size={20} color="gray" />
                    <Text fw={500}>{stock.product.name}</Text>
                </Group>
            ),
            sortAccessor: (stock) => stock.product.name,
        },
        {
            key: 'id',
            label: 'SKU',
            render: (stock) => stock.product.sku,
            sortAccessor: (stock) => stock.product.sku,
        },
        {
            key: 'warehouse',
            label: 'Warehouse',
            render: (stock) => stock.warehouse.name,
            sortAccessor: (stock) => stock.warehouse.name,
        },
        {
            key: 'quantity',
            label: 'Available Quantity',
            render: (stock) => (
                <Badge
                    color={stock.quantity > 0 ? 'blue' : 'gray'}
                    variant="light"
                >
                    {stock.quantity}
                </Badge>
            ),
            align: 'right',
            sortAccessor: (stock) => stock.quantity,
        },
        // {
        //     key: 'id',
        //     label: 'Selling Price',
        //     render: (stock) => formatCurrency(stock.product.price),
        //     align: 'right',
        //     sortAccessor: (stock) => stock.product.price,
        // },
    ];

    return (
        <>
            <Container fluid px={0} py={0}>
                <Stack gap="lg">
                    <Group justify="space-between" align="center">
                        <div>
                            <Title order={2}>Stock Overview</Title>
                            <Text size="sm" c="dimmed" mt={4}>
                                Monitor available inventory across your shops.
                            </Text>
                        </div>

                        <Group>
                            <Button onClick={() => openMovementModal('IN')}>
                                Stock IN
                            </Button>

                            <Button
                                variant="light"
                                onClick={() => openMovementModal('TRANSFER')}
                            >
                                Transfer
                            </Button>
                        </Group>
                    </Group>

                    <Grid>
                        <Grid.Col span={{ base: 12, sm: 4 }}>
                            <Paper withBorder radius="md" p="md">
                                <Group justify="space-between">
                                    <div>
                                        <Text size="sm" c="dimmed">
                                            Total Stock Units
                                        </Text>
                                        <Title order={3} mt={6}>
                                            {totalUnits.toLocaleString()}
                                        </Title>
                                    </div>
                                    <IconBox size={28} color="gray" />
                                </Group>
                            </Paper>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, sm: 4 }}>
                            <Paper withBorder radius="md" p="md">
                                <Group justify="space-between">
                                    <div>
                                        <Text size="sm" c="dimmed">
                                            Products in Stock
                                        </Text>
                                        <Title order={3} mt={6}>
                                            {stockedProducts}
                                        </Title>
                                    </div>
                                    <IconPackage size={28} color="gray" />
                                </Group>
                            </Paper>
                        </Grid.Col>

                        <Grid.Col span={{ base: 12, sm: 4 }}>
                            <Paper withBorder radius="md" p="md">
                                <Group justify="space-between">
                                    <div>
                                        <Text size="sm" c="dimmed">
                                            Shop Holding Stock
                                        </Text>
                                        <Title order={3} mt={6}>
                                            {activeWarehouses}
                                        </Title>
                                    </div>
                                    <IconBuildingWarehouse size={28} color="gray" />
                                </Group>
                            </Paper>
                        </Grid.Col>
                    </Grid>

                    <Paper withBorder radius="md" p="md">
                        {loading ? (
                            <Center py="xl">
                                <Loader />
                            </Center>
                        ) : (
                            <StockPilotTable
                                columns={columns}
                                data={stocks}
                                rowKey="id"
                                minWidth={900}
                            />
                        )}
                    </Paper>
                </Stack>
            </Container>
            <StockMovementModal
                opened={movementModalOpened}
                movementType={movementType}
                onClose={() => setMovementModalOpened(false)}
                onSuccess={fetchStocks}
            />
        </>
    );
};

export default Stock;
