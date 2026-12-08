
import { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Button,
    Grid,
    Group,
    Loader,
    Modal,
    NumberInput,
    Paper,
    Select,
    Stack,
    Text,
    TextInput,
} from '@mantine/core';

import {
    getPurchaseOrders,
    type PurchaseOrder,
} from '../../api/purchaseOrderService';

import deliveryNoteService from '../../api/deliveryNoteService';

interface NewDeliveryNoteModalProps {
    opened: boolean;
    onClose: () => void;
    onCreated: () => void;
}

interface DeliveryLine {
    purchaseOrderAllocationId: number;
    productId: number;
    productName: string;
    productSku: string;
    warehouseId: number;
    warehouseName: string;
    allocatedQuantity: number;
    totalShippedQuantity: number;
    totalRejectedQuantity: number;
    pendingQuantity: number;
}

const getLocalDate = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

export default function NewDeliveryNoteModal({
    opened,
    onClose,
    onCreated,
}: NewDeliveryNoteModalProps) {
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);

    const [purchaseOrderId, setPurchaseOrderId] =
        useState<string | null>(null);

    const [warehouseId, setWarehouseId] =
        useState<string | null>(null);

    const [supplierDeliveryNoteNumber, setSupplierDeliveryNoteNumber] =
        useState('');

    const [deliveryDate, setDeliveryDate] = useState(getLocalDate());

    const [notes, setNotes] = useState('');

    const [quantities, setQuantities] =
        useState<Record<number, number>>({});

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [deliveryLines, setDeliveryLines] = useState<DeliveryLine[]>([]);

    useEffect(() => {
        if (!opened) return;

        let active = true;

        const loadPurchaseOrders = async () => {
            setLoading(true);
            setError(null);

            try {
                const firstPage = await getPurchaseOrders({
                    page: 0,
                    size: 100,
                    sort: 'createdAt,desc',
                });

                let allOrders = [...firstPage.content];

                for (
                    let page = 1;
                    page < firstPage.totalPages;
                    page++
                ) {
                    const response = await getPurchaseOrders({
                        page,
                        size: 100,
                        sort: 'createdAt,desc',
                    });

                    allOrders = [
                        ...allOrders,
                        ...response.content,
                    ];
                }

                if (active) {
                    setPurchaseOrders(
                        allOrders.filter(
                            (po) =>
                                po.status === 'APPROVED' ||
                                po.status === 'PARTIALLY_RECEIVED'
                        )
                    );
                }
            } catch (err) {
                console.error('Failed to load purchase orders:', err);

                if (active) {
                    setError(
                        'Unable to load eligible purchase orders. Please try again.'
                    );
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
    }, [opened]);

    const selectedPurchaseOrder = purchaseOrders.find(
        (po) => String(po.id) === purchaseOrderId
    );

    const warehouseOptions = useMemo(() => {
        if (!selectedPurchaseOrder) return [];

        const warehouses = new Map<number, string>();

        selectedPurchaseOrder.items.forEach((item) => {
            item.allocations.forEach((allocation) => {
                warehouses.set(
                    allocation.warehouseId,
                    allocation.warehouseName
                );
            });
        });

        return Array.from(warehouses.entries()).map(
            ([id, name]) => ({
                value: String(id),
                label: name,
            })
        );
    }, [selectedPurchaseOrder]);

    // const deliveryLines: DeliveryLine[] = useMemo(() => {
    //     if (!selectedPurchaseOrder || !warehouseId) return [];

    //     return selectedPurchaseOrder.items.flatMap((item) =>
    //         item.allocations
    //             .filter(
    //                 (allocation) =>
    //                     allocation.warehouseId === Number(warehouseId)
    //             )
    //             .map((allocation) => ({
    //                 purchaseOrderAllocationId: allocation.id,
    //                 productId: item.productId,
    //                 productName: item.productName,
    //                 productSku: item.productSku,
    //                 warehouseId: allocation.warehouseId,
    //                 warehouseName: allocation.warehouseName,
    //                 allocatedQuantity: allocation.allocatedQuantity,
    //             }))
    //     );
    // }, [selectedPurchaseOrder, warehouseId]);

    useEffect(() => {
        if (!purchaseOrderId || !warehouseId) {
            setDeliveryLines([]);
            setQuantities({});
            return;
        }

        let active = true;

        const loadPendingLines = async () => {
            setDeliveryLines([]);
            setQuantities({});
            setError(null);

            try {
                const lines = await deliveryNoteService.getPendingLines(
                    Number(purchaseOrderId),
                    Number(warehouseId)
                );

                if (active) {
                    setDeliveryLines(lines);
                }
            } catch (err) {
                console.error('Failed to load pending delivery lines:', err);

                if (active) {
                    setError('Unable to load pending delivery quantities. Please try again.');
                }
            }
        };

        loadPendingLines();

        return () => {
            active = false;
        };
    }, [purchaseOrderId, warehouseId]);

    const handlePurchaseOrderChange = (value: string | null) => {
        setPurchaseOrderId(value);
        setWarehouseId(null);
        setQuantities({});
        setError(null);
    };

    const handleWarehouseChange = (value: string | null) => {
        setWarehouseId(value);
        setQuantities({});
        setError(null);
    };

    const handleQuantityChange = (
        allocationId: number,
        value: number | string
    ) => {
        setQuantities((previous) => ({
            ...previous,
            [allocationId]: Number(value) || 0,
        }));
    };

    const handleClose = () => {
        setPurchaseOrderId(null);
        setWarehouseId(null);
        setSupplierDeliveryNoteNumber('');
        setDeliveryDate(getLocalDate());
        setNotes('');
        setQuantities({});
        setError(null);
        onClose();
    };

    const handleSubmit = async () => {
        setError(null);

        if (!purchaseOrderId || !selectedPurchaseOrder) {
            setError('Please select a purchase order.');
            return;
        }

        if (!warehouseId) {
            setError('Please select a destination warehouse.');
            return;
        }

        if (!deliveryDate) {
            setError('Please select a delivery date.');
            return;
        }

        if (deliveryLines.length === 0) {
            setError('No pending delivery quantities are available for this warehouse.');
            return;
        }

        const selectedLines = deliveryLines.filter(
            (line) => (quantities[line.purchaseOrderAllocationId] ?? 0) > 0
        );

        if (selectedLines.length === 0) {
            setError('Please enter a shipped quantity for at least one product.');
            return;
        }

        const invalidLine = deliveryLines.find((line) => {
            const quantity = quantities[line.purchaseOrderAllocationId] ?? 0;

            return (
                !Number.isInteger(quantity) ||
                quantity < 0 ||
                quantity > line.pendingQuantity
            );
        });

        if (invalidLine) {
            setError(
                `Enter a valid shipped quantity for ${invalidLine.productName}. Quantity cannot exceed the pending delivery quantity (${invalidLine.pendingQuantity}).`
            );
            return;
        }

        setSubmitting(true);

        try {
            await deliveryNoteService.create({
                purchaseOrderId: Number(purchaseOrderId),
                supplierDeliveryNoteNumber:
                    supplierDeliveryNoteNumber.trim() || undefined,
                deliveryDate,
                notes: notes.trim() || undefined,
                items: selectedLines.map((line) => ({
                    purchaseOrderAllocationId:
                        line.purchaseOrderAllocationId,
                    shippedQuantity:
                        quantities[line.purchaseOrderAllocationId],
                })),
            });

            onCreated();
            handleClose();
        } catch (err) {
            console.error('Failed to create delivery note:', err);

            setError(
                'Unable to create the delivery note. The PO allocations may have changed or another delivery may still be awaiting a GRN. Refresh and try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };
    
    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title={
                <Text fw={600} size="lg">
                    Create Delivery Note
                </Text>
            }
            size="850px"
            centered
            padding="md"
            radius="md"
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading eligible purchase orders...
                    </Text>
                </Stack>
            ) : (
                <Stack gap="md">
                    {error && (
                        <Alert color="red" title="Delivery note error">
                            {error}
                        </Alert>
                    )}

                    <Paper withBorder p="sm" radius="md">
                        <Stack gap="md">
                            <Select
                                label="Purchase Order"
                                placeholder="Select purchase order"
                                searchable
                                data={purchaseOrders.map((po) => ({
                                    value: String(po.id),
                                    label: `${po.poNumber} - ${po.supplierName}`,
                                }))}
                                value={purchaseOrderId}
                                onChange={handlePurchaseOrderChange}
                                nothingFoundMessage="No eligible purchase orders"
                                required
                            />

                            {purchaseOrderId && (
                                <Select
                                    label="Destination Warehouse"
                                    placeholder="Select warehouse"
                                    data={warehouseOptions}
                                    value={warehouseId}
                                    onChange={handleWarehouseChange}
                                    required
                                />
                            )}

                            <Grid>
                                <Grid.Col span={{ base: 12, sm: 6 }}>
                                    <TextInput
                                        label="Supplier Delivery Note Number"
                                        placeholder="Enter supplier's DN number"
                                        value={supplierDeliveryNoteNumber}
                                        onChange={(event) =>
                                            setSupplierDeliveryNoteNumber(
                                                event.currentTarget.value
                                            )
                                        }
                                    />
                                </Grid.Col>

                                <Grid.Col span={{ base: 12, sm: 6 }}>
                                    <TextInput
                                        type="date"
                                        label="Delivery Date"
                                        value={deliveryDate}
                                        onChange={(event) =>
                                            setDeliveryDate(
                                                event.currentTarget.value
                                            )
                                        }
                                        required
                                    />
                                </Grid.Col>
                            </Grid>
                        </Stack>
                    </Paper>

                    {warehouseId && (
                        <Paper withBorder p="sm" radius="md">
                            <Text fw={600} size="sm" mb="md">
                                Shipped Products
                            </Text>

                            {deliveryLines.length === 0 ? (
                                <Text size="sm" c="dimmed">
                                    No pending delivery quantities for this warehouse.
                                </Text>
                            ) : (
                                <Stack gap="sm">
                                    {deliveryLines.map((line) => (
                                        <Paper
                                            key={line.purchaseOrderAllocationId}
                                            withBorder
                                            p="sm"
                                            radius="md"
                                        >
                                            <Grid align="center">
                                                <Grid.Col
                                                    span={{ base: 12, sm: 7 }}
                                                >
                                                    <Text fw={500} size="sm">
                                                        {line.productName}
                                                    </Text>

                                                    <Text size="xs" c="dimmed">
                                                        SKU: {line.productSku}
                                                    </Text>

                                                    <Text size="xs" c="dimmed">
                                                        Allocated quantity: {line.allocatedQuantity} | Previously shipped: {line.totalShippedQuantity} | Rejected: {line.totalRejectedQuantity} | Pending: {line.pendingQuantity}
                                                    </Text>
                                                </Grid.Col>

                                                <Grid.Col
                                                    span={{ base: 12, sm: 5 }}
                                                >
                                                    <NumberInput
                                                        label="Shipped Quantity"
                                                        min={1}
                                                        max={line.pendingQuantity}
                                                        allowDecimal={false}
                                                        allowNegative={false}
                                                        value={
                                                            quantities[
                                                            line.purchaseOrderAllocationId
                                                            ] ?? 0
                                                        }
                                                        onChange={(value) =>
                                                            handleQuantityChange(
                                                                line.purchaseOrderAllocationId,
                                                                value
                                                            )
                                                        }
                                                        required
                                                    />
                                                </Grid.Col>
                                            </Grid>
                                        </Paper>
                                    ))}
                                </Stack>
                            )}
                        </Paper>
                    )}

                    <Paper withBorder p="sm" radius="md">
                        <TextInput
                            label="Notes"
                            placeholder="Optional delivery notes"
                            value={notes}
                            onChange={(event) =>
                                setNotes(event.currentTarget.value)
                            }
                        />
                    </Paper>

                    {purchaseOrders.length === 0 && (
                        <Text size="sm" c="dimmed">
                            No approved or partially received purchase orders are available.
                        </Text>
                    )}

                    <Group justify="flex-end">
                        <Button
                            variant="default"
                            onClick={handleClose}
                            disabled={submitting}
                        >
                            Cancel
                        </Button>

                        <Button
                            color="blue"
                            onClick={handleSubmit}
                            loading={submitting}
                            disabled={
                                purchaseOrders.length === 0 ||
                                !warehouseId ||
                                deliveryLines.length === 0
                            }
                        >
                            Create Delivery Note
                        </Button>
                    </Group>
                </Stack>
            )}
        </Modal>
    );
}
