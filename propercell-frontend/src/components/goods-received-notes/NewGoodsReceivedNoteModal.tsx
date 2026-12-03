
import { useEffect, useState } from 'react';
import {
    Alert,
    Button,
    Grid,
    Group,
    Modal,
    NumberInput,
    Paper,
    Select,
    Stack,
    Text,
    TextInput,
    Textarea,
} from '@mantine/core';
import deliveryNoteService, {
    type DeliveryNote,
} from '../../api/deliveryNoteService';
import goodsReceivedNoteService, {
    type GoodsReceivedNote,
    type CreateGoodsReceivedNoteItemRequest,
} from '../../api/goodsReceivedNoteService';

interface NewGoodsReceivedNoteModalProps {
    opened: boolean;
    onClose: () => void;
    onCreated: () => void;
}

interface ReceivingItem {
    deliveryNoteItemId: number;
    productName: string;
    productSku: string;
    shippedQuantity: number;
    receivedQuantity: number;
    acceptedQuantity: number;
    rejectionReason: string;
    notes: string;
}

const getErrorMessage = (error: unknown): string => {
    const apiError = error as {
        response?: {
            data?: {
                message?: string;
            };
        };
        message?: string;
    };

    return (
        apiError.response?.data?.message ||
        apiError.message ||
        'Something went wrong. Please try again.'
    );
};

export default function NewGoodsReceivedNoteModal({
    opened,
    onClose,
    onCreated,
}: NewGoodsReceivedNoteModalProps) {
    const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
    const [existingGrns, setExistingGrns] = useState<GoodsReceivedNote[]>([]);
    const [selectedDeliveryNoteId, setSelectedDeliveryNoteId] =
        useState<string | null>(null);

    const [items, setItems] = useState<ReceivingItem[]>([]);
    const [notes, setNotes] = useState('');

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened) return;

        let cancelled = false;

        const loadData = async () => {
            setLoading(true);
            setError(null);

            try {
                const [dnData, grnData] = await Promise.all([
                    deliveryNoteService.getAll(),
                    goodsReceivedNoteService.getAll(),
                ]);

                if (!cancelled) {
                    setDeliveryNotes(dnData);
                    setExistingGrns(grnData);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(getErrorMessage(err));
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadData();

        return () => {
            cancelled = true;
        };
    }, [opened]);

    const availableDeliveryNotes = deliveryNotes.filter(
        (deliveryNote) =>
            !existingGrns.some(
                (grn) => grn.deliveryNoteId === deliveryNote.id
            )
    );

    const selectedDeliveryNote = deliveryNotes.find(
        (deliveryNote) =>
            deliveryNote.id.toString() === selectedDeliveryNoteId
    );

    const handleDeliveryNoteChange = (value: string | null) => {
        setSelectedDeliveryNoteId(value);
        setError(null);

        const deliveryNote = deliveryNotes.find(
            (item) => item.id.toString() === value
        );

        if (!deliveryNote) {
            setItems([]);
            return;
        }

        setItems(
            deliveryNote.items.map((item) => ({
                deliveryNoteItemId: item.id,
                productName: item.productName,
                productSku: item.productSku,
                shippedQuantity: item.shippedQuantity,
                receivedQuantity: item.shippedQuantity,
                acceptedQuantity: item.shippedQuantity,
                rejectionReason: '',
                notes: '',
            }))
        );
    };

    const updateItem = (
        itemId: number,
        field: keyof ReceivingItem,
        value: number | string
    ) => {
        setItems((previous) =>
            previous.map((item) =>
                item.deliveryNoteItemId === itemId
                    ? { ...item, [field]: value }
                    : item
            )
        );
    };

    const handleSubmit = async () => {
        if (!selectedDeliveryNoteId || !selectedDeliveryNote) {
            setError('Select a delivery note.');
            return;
        }

        if (items.length === 0) {
            setError('The selected delivery note has no items.');
            return;
        }

        for (const item of items) {
            if (
                !Number.isInteger(item.receivedQuantity) ||
                item.receivedQuantity < 0 ||
                item.receivedQuantity > item.shippedQuantity
            ) {
                setError(
                    `Enter a valid received quantity for ${item.productName}.`
                );
                return;
            }

            if (
                !Number.isInteger(item.acceptedQuantity) ||
                item.acceptedQuantity < 0 ||
                item.acceptedQuantity > item.receivedQuantity
            ) {
                setError(
                    `Accepted quantity cannot exceed received quantity for ${item.productName}.`
                );
                return;
            }

            const hasDiscrepancy =
                item.receivedQuantity < item.shippedQuantity ||
                item.acceptedQuantity < item.receivedQuantity;

            if (hasDiscrepancy && !item.rejectionReason.trim()) {
                setError(
                    `Enter a discrepancy reason for ${item.productName}.`
                );
                return;
            }
        }

        const requestItems: CreateGoodsReceivedNoteItemRequest[] =
            items.map((item) => ({
                deliveryNoteItemId: item.deliveryNoteItemId,
                receivedQuantity: item.receivedQuantity,
                acceptedQuantity: item.acceptedQuantity,
                rejectionReason: item.rejectionReason.trim() || undefined,
                notes: item.notes.trim() || undefined,
            }));

        setSubmitting(true);
        setError(null);

        try {
            await goodsReceivedNoteService.create({
                deliveryNoteId: Number(selectedDeliveryNoteId),
                notes: notes.trim() || undefined,
                items: requestItems,
            });

            onCreated();
            handleClose();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    const handleClose = () => {
        setSelectedDeliveryNoteId(null);
        setItems([]);
        setNotes('');
        setError(null);
        onClose();
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            title="Record Goods Received Note"
            size="900px"
            centered
            closeOnClickOutside={!submitting}
            closeOnEscape={!submitting}
        >
            <Stack gap="md">
                {error && (
                    <Alert
                        color="red"
                        title="Unable to record GRN"
                        withCloseButton
                        onClose={() => setError(null)}
                    >
                        {error}
                    </Alert>
                )}

                <Select
                    label="Delivery Note"
                    placeholder={
                        loading
                            ? 'Loading delivery notes...'
                            : 'Select a delivery note'
                    }
                    data={availableDeliveryNotes.map((dn) => ({
                        value: dn.id.toString(),
                        label: `${dn.deliveryNoteNumber} — ${dn.poNumber} — ${dn.warehouseName}`,
                    }))}
                    value={selectedDeliveryNoteId}
                    onChange={handleDeliveryNoteChange}
                    searchable
                    nothingFoundMessage="No delivery notes available"
                    disabled={loading || submitting}
                    required
                />

                {selectedDeliveryNote && (
                    <Paper withBorder p="md" radius="md">
                        <Grid>
                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Purchase Order
                                </Text>
                                <Text fw={500}>
                                    {selectedDeliveryNote.poNumber}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Warehouse
                                </Text>
                                <Text fw={500}>
                                    {selectedDeliveryNote.warehouseName}
                                </Text>
                            </Grid.Col>
                        </Grid>
                    </Paper>
                )}

                {items.length > 0 && (
                    <Stack gap="sm">
                        <Text fw={600}>Received Items</Text>

                        {items.map((item) => {
                            const hasDiscrepancy =
                                item.receivedQuantity < item.shippedQuantity ||
                                item.acceptedQuantity < item.receivedQuantity;

                            return (
                                <Paper
                                    key={item.deliveryNoteItemId}
                                    withBorder
                                    p="md"
                                    radius="md"
                                >
                                    <Stack gap="sm">
                                        <Group justify="space-between">
                                            <div>
                                                <Text fw={600}>
                                                    {item.productName}
                                                </Text>
                                                <Text size="xs" c="dimmed">
                                                    SKU: {item.productSku}
                                                </Text>
                                            </div>

                                            <Text size="sm" c="dimmed">
                                                Shipped: {item.shippedQuantity}
                                            </Text>
                                        </Group>

                                        <Grid>
                                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                                <NumberInput
                                                    label="Received Quantity"
                                                    min={0}
                                                    max={item.shippedQuantity}
                                                    allowDecimal={false}
                                                    value={item.receivedQuantity}
                                                    onChange={(value) =>
                                                        updateItem(
                                                            item.deliveryNoteItemId,
                                                            'receivedQuantity',
                                                            typeof value === 'number' ? value : 0
                                                        )
                                                    }
                                                    disabled={submitting}
                                                />
                                            </Grid.Col>

                                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                                <NumberInput
                                                    label="Accepted Quantity"
                                                    min={0}
                                                    max={item.receivedQuantity}
                                                    allowDecimal={false}
                                                    value={item.acceptedQuantity}
                                                    onChange={(value) =>
                                                        updateItem(
                                                            item.deliveryNoteItemId,
                                                            'acceptedQuantity',
                                                            typeof value === 'number' ? value : 0
                                                        )
                                                    }
                                                    disabled={submitting}
                                                />
                                            </Grid.Col>
                                        </Grid>

                                        {hasDiscrepancy && (
                                            <TextInput
                                                label="Discrepancy Reason"
                                                placeholder="e.g. 1 unit damaged or 2 units missing"
                                                value={item.rejectionReason}
                                                onChange={(event) =>
                                                    updateItem(
                                                        item.deliveryNoteItemId,
                                                        'rejectionReason',
                                                        event.currentTarget.value
                                                    )
                                                }
                                                required
                                                disabled={submitting}
                                            />
                                        )}

                                        <Textarea
                                            label="Item Notes"
                                            placeholder="Optional notes"
                                            value={item.notes}
                                            onChange={(event) =>
                                                updateItem(
                                                    item.deliveryNoteItemId,
                                                    'notes',
                                                    event.currentTarget.value
                                                )
                                            }
                                            autosize
                                            minRows={1}
                                            maxRows={3}
                                            disabled={submitting}
                                        />
                                    </Stack>
                                </Paper>
                            );
                        })}
                    </Stack>
                )}

                <Textarea
                    label="GRN Notes"
                    placeholder="Optional receiving notes"
                    value={notes}
                    onChange={(event) => setNotes(event.currentTarget.value)}
                    autosize
                    minRows={2}
                    maxRows={4}
                    disabled={submitting}
                />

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
                        disabled={loading || !selectedDeliveryNoteId}
                    >
                        Record GRN
                    </Button>
                </Group>
            </Stack>
        </Modal>
    );
}
