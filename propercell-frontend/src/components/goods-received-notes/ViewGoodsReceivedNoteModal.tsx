
import { useEffect, useState } from 'react';
import {
    Alert,
    Badge,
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

import goodsReceivedNoteService, {
    type GoodsReceivedNote,
} from '../../api/goodsReceivedNoteService';

interface ViewGoodsReceivedNoteModalProps {
    opened: boolean;
    onClose: () => void;
    goodsReceivedNoteId: number | null;
}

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

export default function ViewGoodsReceivedNoteModal({
    opened,
    onClose,
    goodsReceivedNoteId,
}: ViewGoodsReceivedNoteModalProps) {
    const [grn, setGrn] = useState<GoodsReceivedNote | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!opened || goodsReceivedNoteId === null) return;

        let cancelled = false;

        const loadGrn = async () => {
            setLoading(true);
            setError(null);
            setGrn(null);

            try {
                const data = await goodsReceivedNoteService.getById(
                    goodsReceivedNoteId
                );

                if (!cancelled) {
                    setGrn(data);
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

        loadGrn();

        return () => {
            cancelled = true;
        };
    }, [opened, goodsReceivedNoteId]);

    return (
        <Modal
            opened={opened}
            onClose={onClose}
            title="Goods Received Note Details"
            size="xl"
            centered
        >
            {loading ? (
                <Stack align="center" py="xl">
                    <Loader color="blue" />
                    <Text size="sm" c="dimmed">
                        Loading goods received note...
                    </Text>
                </Stack>
            ) : error ? (
                <Alert color="red">{error}</Alert>
            ) : grn ? (
                <Stack gap="md">
                    <Paper withBorder p="md" radius="md">
                        <Group justify="space-between" align="flex-start">
                            <div>
                                <Title order={3}>{grn.grnNumber}</Title>
                                <Text size="sm" c="dimmed" mt={4}>
                                    Received {formatDateTime(grn.receivedAt)}
                                </Text>
                            </div>

                            <Badge color="green" size="lg">
                                RECORDED
                            </Badge>
                        </Group>

                        <Divider my="md" />

                        <Grid>
                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Delivery Note
                                </Text>
                                <Text fw={500}>
                                    {grn.deliveryNoteNumber}
                                </Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Purchase Order
                                </Text>
                                <Text fw={500}>{grn.poNumber}</Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Warehouse
                                </Text>
                                <Text fw={500}>{grn.warehouseName}</Text>
                            </Grid.Col>

                            <Grid.Col span={{ base: 12, sm: 6 }}>
                                <Text size="xs" c="dimmed">
                                    Received By
                                </Text>
                                <Text fw={500}>{grn.receivedByName}</Text>
                            </Grid.Col>
                        </Grid>
                    </Paper>

                    <div>
                        <Title order={4} mb="sm">
                            Received Items
                        </Title>

                        <Stack gap="sm">
                            {grn.items.map((item) => (
                                <Paper
                                    key={item.id}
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

                                            <Badge
                                                color={
                                                    item.rejectedQuantity > 0
                                                        ? 'red'
                                                        : 'green'
                                                }
                                            >
                                                {item.rejectedQuantity > 0
                                                    ? 'Discrepancy'
                                                    : 'Accepted'}
                                            </Badge>
                                        </Group>

                                        <Grid>
                                            <Grid.Col span={4}>
                                                <Text size="xs" c="dimmed">
                                                    Shipped
                                                </Text>
                                                <Title order={4}>
                                                    {item.shippedQuantity}
                                                </Title>
                                            </Grid.Col>

                                            <Grid.Col span={4}>
                                                <Text size="xs" c="dimmed">
                                                    Received
                                                </Text>
                                                <Title order={4}>
                                                    {item.receivedQuantity}
                                                </Title>
                                            </Grid.Col>

                                            <Grid.Col span={4}>
                                                <Text size="xs" c="dimmed">
                                                    Accepted
                                                </Text>
                                                <Title order={4} c="green">
                                                    {item.acceptedQuantity}
                                                </Title>
                                            </Grid.Col>
                                        </Grid>

                                        {item.rejectedQuantity > 0 && (
                                            <Text size="sm" c="red">
                                                Rejected: {item.rejectedQuantity}
                                            </Text>
                                        )}

                                        {item.rejectionReason && (
                                            <Alert
                                                color="orange"
                                                title="Discrepancy Reason"
                                            >
                                                {item.rejectionReason}
                                            </Alert>
                                        )}

                                        {item.notes && (
                                            <Text size="sm" c="dimmed">
                                                Notes: {item.notes}
                                            </Text>
                                        )}

                                        <Divider />

                                        <Group justify="space-between">
                                            <Text size="xs" c="dimmed">
                                                Allocation #{item.purchaseOrderAllocationId}
                                            </Text>

                                            <Text size="xs" c="dimmed">
                                                Stock Movement: {item.stockMovementId ?? '-'}
                                            </Text>
                                        </Group>
                                    </Stack>
                                </Paper>
                            ))}
                        </Stack>
                    </div>

                    {grn.notes && (
                        <Paper withBorder p="md" radius="md">
                            <Text fw={600} size="sm" mb={5}>
                                GRN Notes
                            </Text>
                            <Text size="sm">{grn.notes}</Text>
                        </Paper>
                    )}

                    <Divider />

                    <Group justify="space-between">
                        <Text size="xs" c="dimmed">
                            Received by {grn.receivedByName}
                        </Text>

                        <Text size="xs" c="dimmed">
                            {formatDateTime(grn.receivedAt)}
                        </Text>
                    </Group>
                </Stack>
            ) : null}
        </Modal>
    );
}
