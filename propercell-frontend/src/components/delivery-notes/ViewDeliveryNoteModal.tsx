
import { useEffect, useState } from 'react';
import {
    Alert,
    Divider,
    Grid,
    Group,
    Loader,
    Modal,
    Paper,
    Stack,
    Text,
    Title,
} from '@mantine/core';

import deliveryNoteService, {
    type DeliveryNote,
} from '../../api/deliveryNoteService';

interface ViewDeliveryNoteModalProps {
    opened: boolean;
    onClose: () => void;
    deliveryNoteId: number | null;
}

const formatDate = (value: string | null) => {
    if (!value) return '-';
    return new Date(value).toLocaleDateString();
};

const formatDateTime = (value: string | null) => {
    if (!value) return '-';
    return new Date(value).toLocaleString();
};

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

export default function ViewDeliveryNoteModal({
    opened,
    onClose,
    deliveryNoteId,
}: ViewDeliveryNoteModalProps) {
    const [deliveryNote, setDeliveryNote] =
        useState<DeliveryNote | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened || deliveryNoteId === null) return;

        let cancelled = false;

        const loadDeliveryNote = async () => {
            setLoading(true);
            setError(null);
            setDeliveryNote(null);

            try {
                const data = await deliveryNoteService.getById(
                    deliveryNoteId
                );

                if (!cancelled) {
                    setDeliveryNote(data);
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

        loadDeliveryNote();

        return () => {
            cancelled = true;
        };
    }, [opened, deliveryNoteId]);

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title="Delivery Note Details"
            size="xl"
            centered
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading delivery note...
                    </Text>
                </Stack>
            ) : error ? (
                <Alert color="red">{error}</Alert>
            ) : deliveryNote ? (
                <Stack gap="md">
                    <Paper withBorder p="md" radius="md">
                        <Group justify="space-between" align="flex-start">
                            <div>
                                <Title order={3}>
                                    {deliveryNote.deliveryNoteNumber}
                                </Title>

                                <Text size="sm" c="dimmed" mt={4}>
                                    Recorded {formatDateTime(deliveryNote.createdAt)}
                                </Text>
                            </div>

                            <Text size="sm" fw={600} c="blue">
                                {deliveryNote.poNumber}
                            </Text>
                        </Group>

                        <Divider my="md" />

                        <Grid>
                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Purchase Order
                                </Text>
                                <Text fw={500}>
                                    {deliveryNote.poNumber}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Destination Warehouse
                                </Text>
                                <Text fw={500}>
                                    {deliveryNote.warehouseName}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Supplier Delivery Note Number
                                </Text>
                                <Text fw={500}>
                                    {deliveryNote.supplierDeliveryNoteNumber || '-'}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Delivery Date
                                </Text>
                                <Text fw={500}>
                                    {formatDate(deliveryNote.deliveryDate)}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Recorded By
                                </Text>
                                <Text fw={500}>
                                    {deliveryNote.recordedByName}
                                </Text>
                            </Grid.Col>
                        </Grid>
                    </Paper>

                    <div>
                        <Title order={4} mb="sm">
                            Shipped Products
                        </Title>

                        <Stack gap="sm">
                            {deliveryNote.items.map((item) => (
                                <Paper
                                    key={item.id}
                                    withBorder
                                    p="md"
                                    radius="md"
                                >
                                    <Group justify="space-between">
                                        <div>
                                            <Text fw={600}>
                                                {item.productName}
                                            </Text>

                                            <Text size="xs" c="dimmed">
                                                SKU: {item.productSku}
                                            </Text>

                                            <Text size="xs" c="dimmed">
                                                Allocation #{item.purchaseOrderAllocationId}
                                            </Text>
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <Text size="xs" c="dimmed">
                                                Shipped Quantity
                                            </Text>
                                            <Title order={3}>
                                                {item.shippedQuantity}
                                            </Title>
                                        </div>
                                    </Group>
                                </Paper>
                            ))}
                        </Stack>
                    </div>

                    {deliveryNote.notes && (
                        <Paper withBorder p="md" radius="md">
                            <Text fw={600} size="sm" mb={5}>
                                Notes
                            </Text>
                            <Text size="sm">
                                {deliveryNote.notes}
                            </Text>
                        </Paper>
                    )}

                    <Divider />

                    <Group justify="flex-end">
                        <Text size="xs" c="dimmed">
                            Recorded by {deliveryNote.recordedByName}
                        </Text>

                        <div style={{ flex: 1 }} />

                        <Text size="xs" c="dimmed">
                            {formatDateTime(deliveryNote.createdAt)}
                        </Text>
                    </Group>
                </Stack>
            ) : null}
        </Modal>
    );
}
