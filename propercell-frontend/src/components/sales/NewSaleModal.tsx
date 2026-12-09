
import { useEffect, useMemo, useState } from 'react';
import {
    ActionIcon,
    Alert,
    Badge,
    Button,
    Divider,
    Grid,
    Group,
    Modal,
    NumberInput,
    Paper,
    Select,
    Stack,
    Table,
    Text,
    TextInput,
    Textarea,
} from '@mantine/core';
import { IconInfoCircle, IconPlus, IconTrash } from '@tabler/icons-react';

import {
    getSaleInventory,
    type CreateSaleRequest,
    type SaleInventoryProduct,
} from '../../api/sales';
import { getWarehouses, type Warehouse } from '../../api/warehouseService';

interface FIFOAllocation {
    batchId: number;
    quantity: number;
    originalSellingPrice: number | null;
    receivedAt: string;
}

interface SaleItem {
    productId: number | null;
    quantity: number;
    unitPrice: number;
    originalSuggestedPrice: number;
    priceOverridden: boolean;
}

interface NewSaleModalProps {
    opened: boolean;
    onClose: () => void;
    onSave: (sale: CreateSaleRequest) => Promise<void> | void;
}

const formatCurrency = (value: number) =>
    `LKR ${value.toLocaleString('en-LK', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const getProductStock = (product: SaleInventoryProduct) =>
    product.totalAvailableQuantity;

const getFIFOAllocations = (
    product: SaleInventoryProduct,
    requestedQuantity: number,
): FIFOAllocation[] => {
    let remaining = requestedQuantity;

    const sortedBatches = [...product.batches].sort((a, b) => {
        const dateComparison = a.receivedAt.localeCompare(b.receivedAt);

        return dateComparison !== 0
            ? dateComparison
            : a.batchId - b.batchId;
    });

    const allocations: FIFOAllocation[] = [];

    for (const batch of sortedBatches) {
        if (remaining <= 0) break;

        const allocated = Math.min(
            remaining,
            batch.remainingQuantity,
        );

        if (allocated <= 0) continue;

        allocations.push({
            batchId: batch.batchId,
            quantity: allocated,
            originalSellingPrice: batch.originalSellingPrice,
            receivedAt: batch.receivedAt,
        });

        remaining -= allocated;
    }

    return allocations;
};

const getSuggestedPrice = (allocations: FIFOAllocation[]) => {
    if (
        allocations.length === 0 ||
        allocations.some(
            (allocation) => allocation.originalSellingPrice === null,
        )
    ) {
        return 0;
    }

    const quantity = allocations.reduce(
        (total, allocation) => total + allocation.quantity,
        0,
    );

    if (quantity === 0) return 0;

    const total = allocations.reduce(
        (sum, allocation) =>
            sum +
            allocation.quantity *
            (allocation.originalSellingPrice ?? 0),
        0,
    );

    return total / quantity;
};

const createEmptyItem = (): SaleItem => ({
    productId: null,
    quantity: 1,
    unitPrice: 0,
    originalSuggestedPrice: 0,
    priceOverridden: false,
});

export default function NewSaleModal({
    opened,
    onClose,
    onSave,
}: NewSaleModalProps) {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [warehouseId, setWarehouseId] = useState<string | null>(null);
    const [inventory, setInventory] = useState<SaleInventoryProduct[]>([]);

    const [loadingWarehouses, setLoadingWarehouses] = useState(false);
    const [loadingInventory, setLoadingInventory] = useState(false);
    const [saving, setSaving] = useState(false);

    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');

    const [saleDate, setSaleDate] = useState(
        new Date().toISOString().slice(0, 10),
    );

    const [items, setItems] = useState<SaleItem[]>([
        createEmptyItem(),
    ]);

    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [amountPaid, setAmountPaid] = useState<number>(0);
    const [discount, setDiscount] = useState<number>(0);
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');

    // Load warehouses when the modal opens.
    useEffect(() => {
        if (!opened) return;

        let cancelled = false;

        const loadWarehouses = async () => {
            setLoadingWarehouses(true);
            setError('');

            try {
                const response = await getWarehouses();

                if (cancelled) return;

                const activeWarehouses = response.filter(
                    (warehouse) => warehouse.active,
                );

                setWarehouses(activeWarehouses);

                setWarehouseId((current) => {
                    if (
                        current &&
                        activeWarehouses.some(
                            (warehouse) =>
                                warehouse.id.toString() === current,
                        )
                    ) {
                        return current;
                    }

                    return activeWarehouses.length > 0
                        ? activeWarehouses[0].id.toString()
                        : null;
                });
            } catch {
                if (!cancelled) {
                    setError('Unable to load warehouses.');
                }
            } finally {
                if (!cancelled) {
                    setLoadingWarehouses(false);
                }
            }
        };

        void loadWarehouses();

        return () => {
            cancelled = true;
        };
    }, [opened]);

    // Load available products and FIFO batches for the selected warehouse.
    useEffect(() => {
        if (!opened || !warehouseId) {
            setInventory([]);
            return;
        }

        let cancelled = false;

        const loadInventory = async () => {
            setLoadingInventory(true);
            setInventory([]);
            setError('');

            try {
                const response = await getSaleInventory(
                    Number(warehouseId),
                );

                if (!cancelled) {
                    setInventory(response);
                }
            } catch {
                if (!cancelled) {
                    setError('Unable to load inventory for this warehouse.');
                }
            } finally {
                if (!cancelled) {
                    setLoadingInventory(false);
                }
            }
        };

        void loadInventory();

        return () => {
            cancelled = true;
        };
    }, [opened, warehouseId]);

    const availableProducts = useMemo(
        () =>
            inventory.filter(
                (product) => getProductStock(product) > 0,
            ),
        [inventory],
    );

    const subtotal = useMemo(
        () =>
            items.reduce(
                (total, item) =>
                    total + item.quantity * item.unitPrice,
                0,
            ),
        [items],
    );

    const grandTotal = Math.max(0, subtotal - discount);

    const balance = Math.max(0, grandTotal - amountPaid);

    const paymentStatus =
        amountPaid === 0
            ? 'UNPAID'
            : amountPaid >= grandTotal
                ? 'PAID'
                : 'PARTIALLY_PAID';

    const updateItem = (
        index: number,
        updates: Partial<SaleItem>,
    ) => {
        setItems((current) =>
            current.map((item, i) =>
                i === index ? { ...item, ...updates } : item,
            ),
        );
    };

    const selectProduct = (
        index: number,
        value: string | null,
    ) => {
        if (!value) return;

        const productId = Number(value);

        if (
            items.some(
                (item, i) =>
                    i !== index && item.productId === productId,
            )
        ) {
            setError('A product can only be added once to an invoice.');
            return;
        }

        const product = availableProducts.find(
            (item) => item.productId === productId,
        );

        if (!product) return;

        const allocations = getFIFOAllocations(product, 1);
        const suggestedPrice = getSuggestedPrice(allocations);

        updateItem(index, {
            productId,
            quantity: 1,
            unitPrice: suggestedPrice,
            originalSuggestedPrice: suggestedPrice,
            priceOverridden: false,
        });

        setError('');
    };

    const updateQuantity = (
        index: number,
        requestedQuantity: number,
    ) => {
        const item = items[index];

        if (!item.productId) return;

        const product = inventory.find(
            (p) => p.productId === item.productId,
        );

        if (!product) return;

        const quantity = Math.max(
            1,
            Math.min(
                Math.floor(requestedQuantity || 1),
                getProductStock(product),
            ),
        );

        const allocations = getFIFOAllocations(product, quantity);
        const suggestedPrice = getSuggestedPrice(allocations);

        if (item.priceOverridden) {
            updateItem(index, { quantity });
        } else {
            updateItem(index, {
                quantity,
                unitPrice: suggestedPrice,
                originalSuggestedPrice: suggestedPrice,
            });
        }
    };

    const updateWarehouse = (value: string | null) => {
        if (!value || value === warehouseId) return;

        setWarehouseId(value);

        setItems([createEmptyItem()]);
        setAmountPaid(0);
        setDiscount(0);
        setError('');
    };

    const addItem = () => {
        setItems((current) => [
            ...current,
            createEmptyItem(),
        ]);
    };

    const removeItem = (index: number) => {
        setItems((current) =>
            current.filter((_, i) => i !== index),
        );
    };

    const handlePaymentStatusChange = (value: string | null) => {
        if (!value) return;

        if (value === 'PAID') {
            setAmountPaid(grandTotal);
        } else if (value === 'UNPAID') {
            setAmountPaid(0);
        } else if (value === 'PARTIALLY_PAID') {
            setAmountPaid(
                grandTotal > 0 ? Math.min(amountPaid, grandTotal - 0.01) : 0,
            );
        }
    };

    const resetForm = () => {
        setCustomerName('');
        setCustomerPhone('');
        setCustomerEmail('');
        setWarehouseId(
            warehouses.length > 0
                ? warehouses[0].id.toString()
                : null,
        );
        setSaleDate(new Date().toISOString().slice(0, 10));
        setItems([createEmptyItem()]);
        setPaymentMethod('CASH');
        setAmountPaid(0);
        setDiscount(0);
        setNotes('');
        setError('');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleSave = async () => {
        setError('');

        if (!customerName.trim()) {
            setError('Please enter the customer name.');
            return;
        }

        if (!warehouseId) {
            setError('Please select a warehouse.');
            return;
        }

        if (items.length === 0 || items.some((item) => !item.productId)) {
            setError('Please select a product for every invoice row.');
            return;
        }

        if (
            items.some(
                (item) =>
                    !Number.isFinite(item.unitPrice) ||
                    item.unitPrice <= 0,
            )
        ) {
            setError('Enter a valid selling price for every product.');
            return;
        }

        for (const item of items) {
            const product = inventory.find(
                (p) => p.productId === item.productId,
            );

            if (!product) {
                setError('A selected product is no longer available.');
                return;
            }

            if (
                item.quantity < 1 ||
                item.quantity > product.totalAvailableQuantity
            ) {
                setError(
                    `Insufficient stock for ${product.productName}.`,
                );
                return;
            }
        }

        if (amountPaid > grandTotal) {
            setError('Amount paid cannot exceed the invoice total.');
            return;
        }

        if (discount < 0 || discount > subtotal) {
            setError('Please enter a valid discount.');
            return;
        }

        const saleRequest: CreateSaleRequest = {
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim() || undefined,
            customerEmail: customerEmail.trim() || undefined,
            warehouseId: Number(warehouseId),
            saleDate: `${saleDate}T00:00:00`,
            paymentMethod: paymentMethod as CreateSaleRequest['paymentMethod'],
            amountPaid,
            discount,
            notes: notes.trim() || undefined,
            items: items.map((item) => ({
                productId: item.productId!,
                quantity: item.quantity,
                unitSellingPrice: item.unitPrice,
            })),
        };

        setSaving(true);

        try {
            await onSave(saleRequest);
            resetForm();
        } catch {
            setError('Unable to save the sale. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={<Text fw={600} size="lg">Create New Sale</Text>}
            size="1100px"
            centered
            padding="md"
            radius="md"
            styles={{
                content: {
                    height: '85vh',
                    maxHeight: '900px',
                    display: 'flex',
                    flexDirection: 'column',
                },
                body: {
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                },
            }}
        >
            <Stack gap="sm">
                {error && (
                    <Alert
                        color="red"
                        icon={<IconInfoCircle size={16} />}
                        onClose={() => setError('')}
                        withCloseButton
                    >
                        {error}
                    </Alert>
                )}

                {/* CUSTOMER AND SALE INFORMATION */}
                <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                    <Grid.Col span={{ base: 12, md: 7 }}>
                        <Paper withBorder p="sm" radius="md" h="100%">
                            <Stack gap="xs">
                                <Text fw={600} size="sm">
                                    Customer Details
                                </Text>

                                <TextInput
                                    label="Customer Name"
                                    placeholder="Enter customer name"
                                    size="sm"
                                    value={customerName}
                                    onChange={(e) =>
                                        setCustomerName(e.currentTarget.value)
                                    }
                                    required
                                />

                                <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                                    <Grid.Col span={6}>
                                        {/* <TextInput
                                            label="Phone Number"
                                            placeholder="07X XXX XXXX"
                                            size="sm"
                                            value={customerPhone}
                                            onChange={(e) =>
                                                setCustomerPhone(e.currentTarget.value)
                                            }
                                        /> */}
                                        <TextInput
                                            name="customer-phone"
                                            autoComplete="tel"
                                            label="Phone Number"
                                            placeholder="07X XXX XXXX"
                                            size="sm"
                                            value={customerPhone}
                                            onChange={(e) =>
                                                setCustomerPhone(e.currentTarget.value)
                                            }
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <TextInput
                                            label="Email"
                                            placeholder="Optional"
                                            size="sm"
                                            value={customerEmail}
                                            onChange={(e) =>
                                                setCustomerEmail(e.currentTarget.value)
                                            }
                                        />
                                    </Grid.Col>
                                </Grid>
                            </Stack>
                        </Paper>
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 5 }}>
                        <Paper withBorder p="sm" radius="md" h="100%">
                            <Stack gap="xs">
                                <Text fw={600} size="sm">
                                    Sale Information
                                </Text>

                                <Select
                                    label="Warehouse"
                                    size="sm"
                                    value={warehouseId}
                                    onChange={updateWarehouse}
                                    data={warehouses.map((warehouse) => ({
                                        value: warehouse.id.toString(),
                                        label: warehouse.name,
                                    }))}
                                    disabled={loadingWarehouses || saving}
                                    placeholder={
                                        loadingWarehouses
                                            ? 'Loading warehouses...'
                                            : 'Select warehouse'
                                    }
                                    searchable
                                />

                                <TextInput
                                    label="Sale Date"
                                    type="date"
                                    size="sm"
                                    value={saleDate}
                                    onChange={(e) =>
                                        setSaleDate(e.currentTarget.value)
                                    }
                                />

                                <Text size="xs" c="dimmed">
                                    Invoice number will be generated when saved.
                                </Text>
                            </Stack>
                        </Paper>
                    </Grid.Col>
                </Grid>

                {/* INVOICE ITEMS */}
                <Paper withBorder p="sm" radius="md">
                    <Group justify="space-between" mb="xs">
                        <Text fw={600} size="sm">
                            Invoice Items
                        </Text>

                        <Badge variant="light" color="blue">
                            {items.filter((item) => item.productId).length} products
                        </Badge>
                    </Group>

                    {loadingInventory && (
                        <Text size="sm" c="dimmed" mb="xs">
                            Loading warehouse inventory...
                        </Text>
                    )}

                    {!loadingInventory &&
                        warehouseId &&
                        availableProducts.length === 0 && (
                            <Alert
                                color="yellow"
                                icon={<IconInfoCircle size={16} />}
                                mb="xs"
                            >
                                No available stock found in this warehouse.
                            </Alert>
                        )}

                    <Table
                        verticalSpacing="xs"
                        horizontalSpacing="xs"
                        highlightOnHover
                    >
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th style={{ width: '30%' }}>Product / FIFO Batches</Table.Th>
                                <Table.Th style={{ width: '12%' }}>Available</Table.Th>
                                <Table.Th style={{ width: '12%' }}>Quantity</Table.Th>
                                <Table.Th style={{ width: '18%' }}>Unit Price</Table.Th>
                                <Table.Th style={{ width: '18%' }}>Total</Table.Th>
                                <Table.Th style={{ width: '10%' }} />
                            </Table.Tr>
                        </Table.Thead>

                        <Table.Tbody>
                            {items.map((item, index) => {
                                const product = inventory.find(
                                    (p) => p.productId === item.productId,
                                );

                                const allocations = product
                                    ? getFIFOAllocations(product, item.quantity)
                                    : [];

                                return (
                                    <Table.Tr key={index}>
                                        <Table.Td>
                                            <Stack gap={4}>
                                                <Select
                                                    placeholder="Select product"
                                                    size="xs"
                                                    searchable
                                                    value={item.productId?.toString() ?? null}
                                                    onChange={(value) =>
                                                        selectProduct(index, value)
                                                    }
                                                    disabled={
                                                        loadingInventory ||
                                                        !warehouseId ||
                                                        saving
                                                    }
                                                    data={availableProducts
                                                        .filter(
                                                            (p) =>
                                                                !items.some(
                                                                    (other, i) =>
                                                                        i !== index &&
                                                                        other.productId === p.productId,
                                                                ),
                                                        )
                                                        .map((p) => ({
                                                            value: p.productId.toString(),
                                                            label: `${p.productName}${p.sku ? ` (${p.sku})` : ''}`,
                                                        }))}
                                                />

                                                {allocations.length > 0 && (
                                                    <Paper
                                                        p={6}
                                                        radius="sm"
                                                        bg="gray.0"
                                                    >
                                                        <Text
                                                            size="xs"
                                                            fw={600}
                                                            mb={3}
                                                        >
                                                            FIFO allocation
                                                        </Text>

                                                        {allocations.map((allocation) => (
                                                            <Group
                                                                key={allocation.batchId}
                                                                justify="space-between"
                                                                gap={4}
                                                            >
                                                                <Text size="xs" c="dimmed">
                                                                    Batch #{allocation.batchId} · {allocation.quantity} units
                                                                </Text>

                                                                <Text size="xs" fw={500}>
                                                                    {allocation.originalSellingPrice === null
                                                                        ? 'Price not set'
                                                                        : formatCurrency(allocation.originalSellingPrice)}
                                                                </Text>
                                                            </Group>
                                                        ))}
                                                    </Paper>
                                                )}
                                            </Stack>
                                        </Table.Td>

                                        <Table.Td>
                                            <Text size="sm" c="dimmed">
                                                {product
                                                    ? getProductStock(product)
                                                    : '—'}
                                            </Text>
                                        </Table.Td>

                                        <Table.Td>
                                            <NumberInput
                                                size="xs"
                                                min={1}
                                                max={
                                                    product
                                                        ? getProductStock(product)
                                                        : 1
                                                }
                                                value={item.quantity}
                                                disabled={!product || saving}
                                                onChange={(value) =>
                                                    updateQuantity(
                                                        index,
                                                        Number(value) || 1,
                                                    )
                                                }
                                            />
                                        </Table.Td>

                                        <Table.Td>
                                            <Stack gap={2}>
                                                <NumberInput
                                                    size="xs"
                                                    min={0}
                                                    decimalScale={2}
                                                    thousandSeparator=","
                                                    value={item.unitPrice}
                                                    disabled={!product || saving}
                                                    onChange={(value) => {
                                                        const price =
                                                            Number(value) || 0;

                                                        updateItem(index, {
                                                            unitPrice: price,
                                                            priceOverridden: true,
                                                        });
                                                    }}
                                                />

                                                {item.priceOverridden && (
                                                    <Badge
                                                        color="orange"
                                                        size="xs"
                                                        variant="light"
                                                    >
                                                        Override
                                                    </Badge>
                                                )}
                                            </Stack>
                                        </Table.Td>

                                        <Table.Td>
                                            <Text size="sm" fw={500}>
                                                {formatCurrency(
                                                    item.quantity * item.unitPrice,
                                                )}
                                            </Text>
                                        </Table.Td>

                                        <Table.Td>
                                            <ActionIcon
                                                color="red"
                                                variant="subtle"
                                                onClick={() => removeItem(index)}
                                                disabled={items.length === 1 || saving}
                                            >
                                                <IconTrash size={16} />
                                            </ActionIcon>
                                        </Table.Td>
                                    </Table.Tr>
                                );
                            })}
                        </Table.Tbody>
                    </Table>

                    <Button
                        variant="light"
                        color="blue"
                        size="xs"
                        leftSection={<IconPlus size={14} />}
                        mt="xs"
                        onClick={addItem}
                        disabled={loadingInventory || !warehouseId || saving}
                    >
                        Add Product
                    </Button>
                </Paper>

                {/* PAYMENT AND INVOICE SUMMARY */}
                <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                    <Grid.Col span={{ base: 12, md: 7 }}>
                        <Paper withBorder p="sm" radius="md" h="100%">
                            <Stack gap="xs">
                                <Text fw={600} size="sm">
                                    Payment Details
                                </Text>

                                <Grid style={{ gap: 'var(--mantine-spacing-sm)' }}>
                                    <Grid.Col span={6}>
                                        <Select
                                            label="Payment Method"
                                            size="sm"
                                            value={paymentMethod}
                                            onChange={(value) =>
                                                value && setPaymentMethod(value)
                                            }
                                            disabled={saving}
                                            data={[
                                                { value: 'CASH', label: 'Cash' },
                                                { value: 'CARD', label: 'Card' },
                                                {
                                                    value: 'BANK_TRANSFER',
                                                    label: 'Bank Transfer',
                                                },
                                            ]}
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <Select
                                            label="Payment Status"
                                            size="sm"
                                            value={paymentStatus}
                                            onChange={handlePaymentStatusChange}
                                            disabled={saving}
                                            data={[
                                                { value: 'PAID', label: 'Paid' },
                                                {
                                                    value: 'PARTIALLY_PAID',
                                                    label: 'Partially Paid',
                                                },
                                                { value: 'UNPAID', label: 'Unpaid' },
                                            ]}
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <NumberInput
                                            label="Amount Paid (LKR)"
                                            size="sm"
                                            min={0}
                                            max={grandTotal}
                                            decimalScale={2}
                                            thousandSeparator=","
                                            value={amountPaid}
                                            disabled={saving}
                                            onChange={(value) => {
                                                const paid = Math.max(
                                                    0,
                                                    Math.min(
                                                        Number(value) || 0,
                                                        grandTotal,
                                                    ),
                                                );

                                                setAmountPaid(paid);
                                            }}
                                        />
                                    </Grid.Col>

                                    <Grid.Col span={6}>
                                        <NumberInput
                                            label="Discount (LKR)"
                                            size="sm"
                                            min={0}
                                            max={subtotal}
                                            decimalScale={2}
                                            thousandSeparator=","
                                            value={discount}
                                            disabled={saving}
                                            onChange={(value) => {
                                                const newDiscount = Math.max(
                                                    0,
                                                    Math.min(
                                                        Number(value) || 0,
                                                        subtotal,
                                                    ),
                                                );

                                                setDiscount(newDiscount);
                                                setAmountPaid((paid) =>
                                                    Math.min(
                                                        paid,
                                                        subtotal - newDiscount,
                                                    ),
                                                );
                                            }}
                                        />
                                    </Grid.Col>
                                </Grid>

                                <Textarea
                                    label="Notes"
                                    placeholder="Optional sale notes..."
                                    size="sm"
                                    autosize
                                    minRows={2}
                                    maxRows={2}
                                    value={notes}
                                    onChange={(e) =>
                                        setNotes(e.currentTarget.value)
                                    }
                                    disabled={saving}
                                />
                            </Stack>
                        </Paper>
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 5 }}>
                        <Paper withBorder p="sm" radius="md" h="100%">
                            <Stack gap="sm">
                                <Text fw={600} size="sm">
                                    Invoice Summary
                                </Text>

                                <Group justify="space-between">
                                    <Text size="sm" c="dimmed">Subtotal</Text>
                                    <Text size="sm" fw={500}>
                                        {formatCurrency(subtotal)}
                                    </Text>
                                </Group>

                                <Group justify="space-between">
                                    <Text size="sm" c="dimmed">Discount</Text>
                                    <Text size="sm" fw={500}>
                                        - {formatCurrency(discount)}
                                    </Text>
                                </Group>

                                <Divider />

                                <Group justify="space-between">
                                    <Text fw={600}>Grand Total</Text>
                                    <Text fw={700} size="lg" c="blue">
                                        {formatCurrency(grandTotal)}
                                    </Text>
                                </Group>

                                <Group justify="space-between">
                                    <Text size="sm" c="dimmed">Amount Paid</Text>
                                    <Text size="sm" fw={500}>
                                        {formatCurrency(amountPaid)}
                                    </Text>
                                </Group>

                                <Group justify="space-between">
                                    <Text size="sm" c="dimmed">Outstanding Balance</Text>
                                    <Text
                                        size="sm"
                                        fw={600}
                                        c={balance > 0 ? 'orange' : 'green'}
                                    >
                                        {formatCurrency(balance)}
                                    </Text>
                                </Group>

                                <Divider />

                                <Badge
                                    color={
                                        balance === 0
                                            ? 'green'
                                            : amountPaid > 0
                                                ? 'orange'
                                                : 'red'
                                    }
                                    variant="light"
                                    size="lg"
                                    fullWidth
                                >
                                    {balance === 0
                                        ? 'Fully Paid'
                                        : amountPaid > 0
                                            ? 'Partially Paid'
                                            : 'Payment Outstanding'}
                                </Badge>
                            </Stack>
                        </Paper>
                    </Grid.Col>
                </Grid>

                {/* FOOTER */}
                <Divider />

                <Group justify="space-between">
                    <Text size="xs" c="dimmed">
                        All amounts are in LKR.
                    </Text>

                    <Group>
                        <Button
                            variant="default"
                            onClick={handleClose}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button
                            color="blue"
                            onClick={handleSave}
                            loading={saving}
                            disabled={
                                loadingWarehouses ||
                                loadingInventory ||
                                !warehouseId ||
                                items.length === 0 ||
                                items.every((item) => !item.productId)
                            }
                        >
                            Save Sale
                        </Button>
                    </Group>
                </Group>
            </Stack>
        </Modal>
    );
}
